/**
 * Minimal OpenRouter client (OpenAI-compatible chat completions).
 *
 * Only what the public assistant needs: one request, a hard timeout, and
 * explicit errors for rate limiting (429) and timeouts so the caller can turn
 * them into a clear HTTP response instead of hanging.
 */

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type ChatProviderErrorKind =
  | "not_configured"
  | "rate_limited"
  | "timeout"
  | "upstream"
  | "network";

export class ChatProviderError extends Error {
  readonly kind: ChatProviderErrorKind;
  readonly status: number;
  readonly retryAfterSeconds: number;

  constructor(
    kind: ChatProviderErrorKind,
    message: string,
    options: { status?: number; retryAfterSeconds?: number } = {},
  ) {
    super(message);
    this.name = "ChatProviderError";
    this.kind = kind;
    this.status = options.status ?? 0;
    this.retryAfterSeconds = options.retryAfterSeconds ?? 0;
  }
}

export type OpenRouterClientOptions = {
  apiKey?: string;
  model?: string;
  baseUrl?: string;
  timeoutMs?: number;
  /** Injected for tests; defaults to the global fetch. */
  fetchImpl?: typeof fetch;
  appName?: string;
  appUrl?: string;
};

const DEFAULT_RETRY_AFTER_SECONDS = 5;
const MAX_RETRY_AFTER_SECONDS = 60;

/** Reads the `Retry-After` header (seconds) and clamps it to a sane range. */
export const parseRetryAfter = (header: string | null): number => {
  if (!header) {
    return DEFAULT_RETRY_AFTER_SECONDS;
  }

  const seconds = Number.parseInt(header, 10);

  if (!Number.isFinite(seconds) || seconds <= 0) {
    return DEFAULT_RETRY_AFTER_SECONDS;
  }

  return Math.min(seconds, MAX_RETRY_AFTER_SECONDS);
};

const isAbortError = (error: unknown) =>
  error instanceof Error &&
  (error.name === "AbortError" || error.name === "TimeoutError");

export const createOpenRouterClient = (options: OpenRouterClientOptions) => {
  const model = options.model ?? "openrouter/free";
  const baseUrl = (options.baseUrl ?? "https://openrouter.ai/api/v1").replace(/\/+$/, "");
  const timeoutMs = options.timeoutMs ?? 20_000;
  const fetchImpl = options.fetchImpl ?? fetch;

  const complete = async (
    messages: ChatMessage[],
    request: { timeoutMs?: number } = {},
  ): Promise<string> => {
    if (!options.apiKey) {
      throw new ChatProviderError(
        "not_configured",
        "The assistant is not configured yet. Please call our office instead.",
      );
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), request.timeoutMs ?? timeoutMs);

    try {
      const response = await fetchImpl(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${options.apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": options.appUrl ?? "http://localhost:3000",
          "X-Title": options.appName ?? "City Light Properties Assistant",
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.2,
          // Free routing sometimes picks a reasoning model. With a small budget
          // it spends every token on hidden reasoning and returns content: null
          // (finish_reason "length"), so disable reasoning and leave headroom.
          max_tokens: 800,
          reasoning: { max_tokens: 0 },
        }),
        signal: controller.signal,
      });

      if (response.status === 429) {
        throw new ChatProviderError(
          "rate_limited",
          "The assistant is receiving too many requests right now.",
          {
            status: 429,
            retryAfterSeconds: parseRetryAfter(response.headers.get("retry-after")),
          },
        );
      }

      if (!response.ok) {
        throw new ChatProviderError(
          "upstream",
          `The assistant provider returned an error (${response.status}).`,
          { status: response.status },
        );
      }

      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string | null } }>;
      };

      const content = data.choices?.[0]?.message?.content?.trim();

      if (!content) {
        throw new ChatProviderError("upstream", "The assistant returned an empty answer.");
      }

      return content;
    } catch (error) {
      if (error instanceof ChatProviderError) {
        throw error;
      }

      if (isAbortError(error)) {
        throw new ChatProviderError(
          "timeout",
          "The assistant took too long to answer. Please try again.",
        );
      }

      throw new ChatProviderError(
        "network",
        "Could not reach the assistant provider. Please try again.",
      );
    } finally {
      clearTimeout(timer);
    }
  };

  return { complete, model };
};
