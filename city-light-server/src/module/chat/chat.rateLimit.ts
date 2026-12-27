import type { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";

/**
 * In-memory sliding-window limiter, keyed by client IP.
 *
 * Good enough for a single server instance. When the API runs on several
 * instances (or serverless), move the same interface onto Redis — the
 * middleware only calls `limiter.check(key)`.
 */

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  /** Seconds until the client may retry (only set when blocked). */
  retryAfterSeconds: number;
};

export type RateLimiter = {
  check(key: string): RateLimitResult;
  reset(): void;
};

export type RateLimiterOptions = {
  limit: number;
  windowMs: number;
  /** Injectable clock so tests do not need to wait. */
  now?: () => number;
};

const MAX_TRACKED_KEYS = 10_000;

export const createRateLimiter = ({
  limit,
  windowMs,
  now = () => Date.now(),
}: RateLimiterOptions): RateLimiter => {
  const hits = new Map<string, number[]>();

  const prune = (currentTime: number) => {
    if (hits.size < MAX_TRACKED_KEYS) {
      return;
    }

    const windowStart = currentTime - windowMs;

    for (const [key, timestamps] of hits) {
      const last = timestamps[timestamps.length - 1];
      if (last === undefined || last <= windowStart) {
        hits.delete(key);
      }
    }
  };

  const check = (key: string): RateLimitResult => {
    const currentTime = now();
    const windowStart = currentTime - windowMs;
    const recent = (hits.get(key) ?? []).filter((timestamp) => timestamp > windowStart);

    if (recent.length >= limit) {
      hits.set(key, recent);
      const oldest = recent[0] ?? currentTime;
      const retryAfterMs = Math.max(oldest + windowMs - currentTime, 1000);

      return {
        allowed: false,
        limit,
        remaining: 0,
        retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
      };
    }

    recent.push(currentTime);
    hits.set(key, recent);
    prune(currentTime);

    return {
      allowed: true,
      limit,
      remaining: limit - recent.length,
      retryAfterSeconds: 0,
    };
  };

  return {
    check,
    reset: () => hits.clear(),
  };
};

const clientKey = (req: Request) =>
  req.ip ?? req.socket.remoteAddress ?? "unknown";

export const rateLimitMiddleware =
  (limiter: RateLimiter) => (req: Request, res: Response, next: NextFunction) => {
    const result = limiter.check(clientKey(req));

    res.setHeader("X-RateLimit-Limit", String(result.limit));
    res.setHeader("X-RateLimit-Remaining", String(result.remaining));

    if (!result.allowed) {
      res.setHeader("Retry-After", String(result.retryAfterSeconds));

      res.status(httpStatus.TOO_MANY_REQUESTS).json({
        success: false,
        statusCode: httpStatus.TOO_MANY_REQUESTS,
        message: `Too many requests. Please try again in ${result.retryAfterSeconds} seconds.`,
        error: "RateLimitError",
      });

      return;
    }

    next();
  };
