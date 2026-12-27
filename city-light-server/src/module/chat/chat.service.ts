import config from "../../config";
import type { AssistantAnswer } from "../assistant/assistant.interface";
import { assistantService } from "../assistant/assistant.service";
import {
  type ChatMessage,
  ChatProviderError,
  createOpenRouterClient,
} from "./chat.openrouter";
import {
  buildFallbackAnswer,
  buildSystemPrompt,
  type ChatLanguage,
  detectLanguage,
  guardModelIdentity,
  noMatchReply,
  sanitizeAnswer,
  unknownReply,
} from "./chat.prompt";
import { MAX_HISTORY_MESSAGES, type TChatHistoryItem } from "./chat.validation";

export type ChatInput = {
  message: string;
  locale?: ChatLanguage;
  history?: TChatHistoryItem[];
};

export type ChatReply = {
  answer: string;
  language: ChatLanguage;
  /** True when the answer is the deterministic "we don't know" text. */
  fallback: boolean;
  /** Public slugs the answer was built from. */
  sources: string[];
  model: string;
};

export type ChatService = {
  answer(input: ChatInput): Promise<ChatReply>;
};

/** Retrieval is injectable so the endpoint can be tested without a database. */
export type ChatServiceDeps = {
  retrieve: (question: string) => Promise<AssistantAnswer>;
  complete: (messages: ChatMessage[]) => Promise<string>;
  phone?: string;
  model?: string;
  companyName?: string;
};

const collectSources = (context: AssistantAnswer): string[] => [
  ...context.properties.items.map((item) => `property:${item.slug}`),
  ...context.people.items.map((person) => `person:${person.slug}`),
];

/**
 * Small TTL cache for repeated questions. The free model quota is tiny, so the
 * same question asked twice should not cost two provider calls.
 */
type CacheEntry = { value: ChatReply; expiresAt: number };

export type AnswerCache = {
  get(key: string): ChatReply | undefined;
  set(key: string, value: ChatReply): void;
  clear(): void;
};

export const createAnswerCache = (options: { ttlMs?: number; maxEntries?: number } = {}): AnswerCache => {
  const ttlMs = options.ttlMs ?? config.chat_cache_ttl_ms;
  const maxEntries = options.maxEntries ?? config.chat_cache_max_entries;
  const store = new Map<string, CacheEntry>();

  return {
    get(key) {
      const entry = store.get(key);

      if (!entry) {
        return undefined;
      }

      if (entry.expiresAt <= Date.now()) {
        store.delete(key);
        return undefined;
      }

      return entry.value;
    },
    set(key, value) {
      if (store.size >= maxEntries) {
        const oldest = store.keys().next().value;

        if (oldest) {
          store.delete(oldest);
        }
      }

      store.set(key, { value, expiresAt: Date.now() + ttlMs });
    },
    clear() {
      store.clear();
    },
  };
};

/**
 * The free OpenRouter router occasionally answers with an empty body or a 5xx.
 * One retry fixes most of those; 429 and timeouts are never retried (they are
 * reported to the visitor instead, so we do not double up on a busy provider).
 */
const MAX_COMPLETION_ATTEMPTS = 2;

const isRetryable = (error: unknown) =>
  error instanceof ChatProviderError &&
  (error.kind === "upstream" || error.kind === "network");

export const createChatService = (
  deps: ChatServiceDeps & { cache?: AnswerCache },
): ChatService => {
  const {
    retrieve,
    complete,
    phone: configuredPhone = config.chat_fallback_phone,
    model = config.openrouter_model,
    companyName = config.app_name,
    cache,
  } = deps;

  const answer = async (input: ChatInput): Promise<ChatReply> => {
    const { message, locale, history = [] } = input;
    const language = detectLanguage(locale, message);

    // A repeated question with no conversation context is answered from cache.
    const cacheKey = history.length === 0 ? `${language}:${message.trim().toLowerCase()}` : null;

    if (cacheKey) {
      const cached = cache?.get(cacheKey);

      if (cached) {
        return cached;
      }
    }

    // 1. Database facts for this question, filtered by the retrieval service.
    const context = await retrieve(message);

    // Only a published company line is ever quoted back to the visitor.
    const phone = context.company?.phones?.[0] ?? configuredPhone;

    // 2a. A structured property search (type / status / location) that matched
    //     nothing is answered deterministically, so the model can never invent
    //     a count for it. Free-text-only questions are NOT short-circuited:
    //     they include company and general questions that the model should
    //     answer from the rest of the context.
    const filters = context.filters;
    const hasStructuredFilter =
      Boolean(filters.type) ||
      Boolean(filters.status) ||
      filters.locationSlugs.length > 0;

    if (
      hasStructuredFilter &&
      context.properties.total === 0 &&
      !context.topics.includes("people")
    ) {
      return {
        answer: noMatchReply(language, phone),
        language,
        fallback: true,
        sources: [],
        model: "none",
      };
    }

    // 2. Nothing in the database matched: skip the model entirely and answer
    //    deterministically with the office phone number.
    const hasData =
      context.properties.total > 0 ||
      context.people.items.length > 0 ||
      context.company !== null;

    if (!hasData) {
      return {
        answer: unknownReply(language, phone),
        language,
        fallback: true,
        sources: [],
        model: "none",
      };
    }

    // 3. Ask the model, grounded on that context only. Recent turns are sent
    //    for continuity; the current question is always the last message.
    const messages: ChatMessage[] = [
      {
        role: "system",
        content: buildSystemPrompt({
          context,
          language,
          phone,
          companyName: context.company?.name ?? companyName,
        }),
      },
      ...history.slice(-MAX_HISTORY_MESSAGES),
      { role: "user" as const, content: message },
    ];

    let lastError: unknown;

    for (let attempt = 1; attempt <= MAX_COMPLETION_ATTEMPTS; attempt += 1) {
      try {
        const content = await complete(messages);
        const reply: ChatReply = {
          answer: guardModelIdentity(sanitizeAnswer(content), language),
          language,
          fallback: false,
          sources: collectSources(context),
          model,
        };

        if (cacheKey) {
          cache?.set(cacheKey, reply);
        }

        return reply;
      } catch (error) {
        lastError = error;

        if (!isRetryable(error) || attempt === MAX_COMPLETION_ATTEMPTS) {
          break;
        }
      }
    }

    // The provider is rate limited, slow or down. The visitor still gets a
    // real answer built from the database facts, never a dead end.
    if (lastError instanceof ChatProviderError) {
      console.error("[chat] provider unavailable, using database answer", {
        kind: lastError.kind,
        status: lastError.status,
      });

      const fallbackReply: ChatReply = {
        answer: buildFallbackAnswer(context, language, phone),
        language,
        fallback: true,
        sources: collectSources(context),
        model: "none",
      };

      if (cacheKey) {
        cache?.set(cacheKey, fallbackReply);
      }

      return fallbackReply;
    }

    throw lastError;
  };

  return { answer };
};

const openRouter = createOpenRouterClient({
  apiKey: config.openrouter_api_key,
  model: config.openrouter_model,
  baseUrl: config.openrouter_base_url,
  timeoutMs: config.openrouter_timeout_ms,
  appName: config.app_name,
  appUrl: (config.app_url ?? "").split(",")[0]?.trim() || undefined,
});

export const chatService = createChatService({
  retrieve: (question) => assistantService.ask(question),
  complete: (messages) => openRouter.complete(messages),
  cache: createAnswerCache(),
});
