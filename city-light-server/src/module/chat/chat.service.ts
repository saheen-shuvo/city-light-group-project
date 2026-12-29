import config from "../../config";
import type { AssistantAnswer, AssistantFilters } from "../assistant/assistant.interface";
import { assistantService } from "../assistant/assistant.service";
import { searchKnowledge } from "../knowledge/knowledge.search";
import {
  type ChatMessage,
  ChatProviderError,
  createOpenRouterClient,
} from "./chat.openrouter";
import { findCurrentProject } from "./chat.project";
import type { ChatAction, PropertyCard } from "./chat.recommend";
import {
  buildFallbackAnswer,
  buildSystemPrompt,
  type ChatLanguage,
  detectLanguage,
  guardModelIdentity,
  guardPromptLeak,
  isUnreadable,
  noMatchReply,
  sanitizeAnswer,
  unknownReply,
} from "./chat.prompt";
import { MAX_HISTORY_MESSAGES, type TChatHistoryItem } from "./chat.validation";

export type ChatInput = {
  message: string;
  locale?: ChatLanguage;
  history?: TChatHistoryItem[];
  /** Slug of the project page the question was asked on. */
  projectSlug?: string;
  /** What the conversation layer already worked out about what to fetch. */
  retrieval?: RetrievalPlan;
  /** Stored session state; absent when there is no session. */
  state?: unknown;
};

export type RetrievalPlan = {
  text: string;
  filters: AssistantFilters;
  properties: boolean;
  /** False when the filters were only remembered, not asked for now. */
  strict: boolean;
};

export type ChatReply = {
  answer: string;
  language: ChatLanguage;
  /** True when the answer is the deterministic "we don't know" text. */
  fallback: boolean;
  /** Public slugs the answer was built from. */
  sources: string[];
  model: string;
  /** Provider requests made for this reply. */
  aiCalls?: number;
  /** The data had nothing to say, as opposed to an empty search. */
  unanswered?: boolean;
  /** What the question was about, for daily totals. */
  about?: { locations: string[]; project?: string };
  /** Listings to show under the answer, built from published rows only. */
  cards?: PropertyCard[];
  /** Links to the site's enquiry options. */
  actions?: ChatAction[];
  /** Session state to save. Never sent to the browser. */
  state?: unknown;
};

export type ChatService = {
  answer(input: ChatInput): Promise<ChatReply>;
};

/** Retrieval is injectable so the endpoint can be tested without a database. */
export type ChatServiceDeps = {
  retrieve: (
    question: string,
    options: { projectSlug?: string; retrieval?: RetrievalPlan },
  ) => Promise<AssistantAnswer>;
  complete: (messages: ChatMessage[], options: { timeoutMs: number }) => Promise<string>;
  /** Time budget shared by every provider attempt for one question. */
  totalTimeoutMs?: number;
  now?: () => number;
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
  set(key: string, value: ChatReply, ttlMs?: number): void;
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
    set(key, value, entryTtlMs = ttlMs) {
      if (store.size >= maxEntries) {
        const oldest = store.keys().next().value;

        if (oldest) {
          store.delete(oldest);
        }
      }

      store.set(key, { value, expiresAt: Date.now() + entryTtlMs });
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
/**
 * A fallback is only held briefly: long enough to spare a struggling provider,
 * short enough that a real answer returns as soon as it recovers.
 */
export const FALLBACK_CACHE_TTL_MS = 15_000;
/** A retry with less time than this left would only time out. */
const MIN_RETRY_BUDGET_MS = 3_000;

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
    totalTimeoutMs = config.openrouter_timeout_ms,
    now = () => Date.now(),
    cache,
  } = deps;

  const answer = async (input: ChatInput): Promise<ChatReply> => {
    const { message, locale, history = [], projectSlug, retrieval } = input;
    const language = detectLanguage(locale, message);

    // A repeated question with no conversation context is answered from cache.
    const cacheKey =
      history.length === 0
        ? `${language}:${projectSlug ?? ""}:${JSON.stringify(retrieval?.filters ?? "")}:${message.trim().toLowerCase()}`
        : null;

    if (cacheKey) {
      const cached = cache?.get(cacheKey);

      if (cached) {
        return { ...cached, aiCalls: 0 };
      }
    }

    // 1. Database facts for this question, filtered by the retrieval service.
    let context = await retrieve(message, { projectSlug, retrieval });

    // An empty result under remembered filters says nothing about this
    // question, so the model is not shown a count of zero.
    if (retrieval && !retrieval.strict && context.properties.total === 0) {
      context = { ...context, topics: context.topics.filter((topic) => topic !== "properties") };
    }
    // A published entry or the open project page can answer what a property
    // search cannot.
    const hasExtraContext = Boolean(context.knowledge?.length || context.currentProject);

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
      filters.locationSlugs.length > 0 ||
      filters.maxPrice !== undefined ||
      filters.minPrice !== undefined;

    if (
      !hasExtraContext &&
      hasStructuredFilter &&
      context.topics.includes("properties") &&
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
      hasExtraContext ||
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
        unanswered: true,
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
    let aiCalls = 0;
    const deadline = now() + totalTimeoutMs;

    for (let attempt = 1; attempt <= MAX_COMPLETION_ATTEMPTS; attempt += 1) {
      const remainingMs = deadline - now();

      if (attempt > 1 && remainingMs < MIN_RETRY_BUDGET_MS) {
        break;
      }

      try {
        aiCalls += 1;
        const content = await complete(messages, { timeoutMs: remainingMs });

        if (isUnreadable(content, language)) {
          throw new ChatProviderError("upstream", "The assistant returned an unreadable answer.");
        }

        const reply: ChatReply = {
          answer: guardPromptLeak(
            guardModelIdentity(sanitizeAnswer(content), language),
            language,
          ),
          language,
          fallback: false,
          sources: collectSources(context),
          model,
          aiCalls,
        };
        // The model is told to give the office number when it does not know.
        reply.unanswered = reply.answer
          .replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)))
          .includes(phone);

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
        aiCalls,
      };

      if (cacheKey) {
        cache?.set(cacheKey, fallbackReply, FALLBACK_CACHE_TTL_MS);
      }

      return fallbackReply;
    }

    throw lastError;
  };

  return { answer };
};

/** Exported so that knowledge base edits can drop answers built before them. */
export const answerCache = createAnswerCache();

/**
 * Knowledge and page context are extras: if either lookup fails, the question
 * is still answered from the rest.
 */
const optional = async <T>(work: Promise<T>, fallback: T, label: string): Promise<T> =>
  work.catch(() => {
    console.error(`[chat] ${label} lookup failed`);
    return fallback;
  });

const openRouter = createOpenRouterClient({
  apiKey: config.openrouter_api_key,
  model: config.openrouter_model,
  baseUrl: config.openrouter_base_url,
  timeoutMs: config.openrouter_timeout_ms,
  appName: config.app_name,
  appUrl: (config.app_url ?? "").split(",")[0]?.trim() || undefined,
});

export const chatService = createChatService({
  retrieve: async (question, { projectSlug, retrieval }) => {
    const [context, knowledge, currentProject] = await Promise.all([
      assistantService.ask(retrieval?.text ?? question, retrieval),
      optional(searchKnowledge(question), [], "knowledge"),
      projectSlug ? optional(findCurrentProject(projectSlug), null, "project") : null,
    ]);

    return { ...context, knowledge, currentProject };
  },
  complete: (messages, options) => openRouter.complete(messages, options),
  cache: answerCache,
});
