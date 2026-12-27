import assert from "node:assert/strict";
import express from "express";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";
import httpStatus from "http-status";
import { globalErrorHandler } from "../../middleware/globalErrorHandler";
import { notFound } from "../../middleware/notFound";
import { AppError } from "../../utils/AppError";
import { createChatRouter } from "./chat.route";
import type { ChatService } from "./chat.service";
import { MAX_HISTORY_MESSAGES, MAX_MESSAGE_LENGTH } from "./chat.validation";

const okService = (answer = "There are 2 ongoing projects in Mirpur.") => {
  const calls: Array<{ message: string; locale?: string; history?: unknown }> = [];

  const service: ChatService = {
    answer: async (input) => {
      calls.push(input);
      return {
        answer,
        language: input.locale ?? "en",
        fallback: false,
        sources: ["property:city-light-mirpur-heights"],
        model: "openrouter/free",
      };
    },
  };

  return { service, calls };
};

const startApp = async (
  service: ChatService,
  options: { limit?: number; windowMs?: number } = {},
) => {
  const app = express();
  app.use(express.json());
  app.use("/api/chat", createChatRouter({ service, limit: options.limit ?? 100, windowMs: options.windowMs ?? 60_000 }));
  app.use(notFound);
  app.use(globalErrorHandler);

  const server: Server = await new Promise((resolve) => {
    const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
  });

  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;

  return {
    url: `http://127.0.0.1:${port}/api/chat`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
};

const post = (url: string, body: unknown) =>
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

describe("POST /api/chat", () => {
  let app: Awaited<ReturnType<typeof startApp>>;
  let calls: Array<{ message: string }>;

  before(async () => {
    const started = okService();
    calls = started.calls;
    app = await startApp(started.service);
  });

  after(async () => {
    await app.close();
  });

  it("answers a visitor question", async () => {
    const response = await post(app.url, { message: "Show ongoing apartments in Mirpur" });
    const body = await response.json();

    assert.equal(response.status, httpStatus.OK);
    assert.equal(body.success, true);
    assert.equal(body.data.answer, "There are 2 ongoing projects in Mirpur.");
    assert.equal(body.data.fallback, false);
    assert.deepEqual(body.data.sources, ["property:city-light-mirpur-heights"]);
    assert.equal(calls.at(-1)?.message, "Show ongoing apartments in Mirpur");
  });

  it("rejects a missing message with 400", async () => {
    const response = await post(app.url, {});
    const body = await response.json();

    assert.equal(response.status, httpStatus.BAD_REQUEST);
    assert.equal(body.success, false);
    assert.match(body.message, /Question|Message/);
  });

  it("rejects a message longer than the limit", async () => {
    const response = await post(app.url, { message: "a".repeat(MAX_MESSAGE_LENGTH + 1) });
    const body = await response.json();

    assert.equal(response.status, httpStatus.BAD_REQUEST);
    assert.match(body.message, /at most 500 characters/);
  });

  it("rejects too many history messages", async () => {
    const history = Array.from({ length: MAX_HISTORY_MESSAGES + 1 }, (_, index) => ({
      role: "user",
      content: `turn ${index}`,
    }));

    const response = await post(app.url, { message: "hello", history });

    assert.equal(response.status, httpStatus.BAD_REQUEST);
  });

  it("accepts a long previous answer and trims it instead of failing", async () => {
    const response = await post(app.url, {
      message: "and in Uttara?",
      history: [{ role: "assistant", content: "a".repeat(900) }],
    });

    assert.equal(response.status, httpStatus.OK);
    // The service received the question even though the earlier answer was long.
    assert.equal(calls.at(-1)?.message, "and in Uttara?");
  });

  it("accepts a valid history", async () => {
    const response = await post(app.url, {
      message: "and in Uttara?",
      history: [{ role: "user", content: "Show flats in Mirpur" }],
    });

    assert.equal(response.status, httpStatus.OK);
  });
});

describe("POST /api/chat rate limiting", () => {
  it("blocks the fourth request from the same IP in the window", async () => {
    const started = okService();
    const limited = await startApp(started.service, { limit: 3, windowMs: 60_000 });

    try {
      const first = await post(limited.url, { message: "one" });
      const second = await post(limited.url, { message: "two" });
      const third = await post(limited.url, { message: "three" });
      const fourth = await post(limited.url, { message: "four" });
      const body = await fourth.json();

      assert.equal(first.status, httpStatus.OK);
      assert.equal(second.status, httpStatus.OK);
      assert.equal(third.status, httpStatus.OK);

      assert.equal(fourth.status, httpStatus.TOO_MANY_REQUESTS);
      assert.equal(body.success, false);
      assert.match(body.message, /Too many requests/);
      assert.ok(Number(fourth.headers.get("retry-after")) >= 1);
      assert.equal(fourth.headers.get("x-ratelimit-remaining"), "0");

      // The blocked request never reached the service.
      assert.equal(started.calls.length, 3);
    } finally {
      await limited.close();
    }
  });
});

describe("POST /api/chat error handling", () => {
  it("returns 504 when the provider times out", async () => {
    const failing = await startApp({
      answer: async () => {
        throw new AppError(httpStatus.GATEWAY_TIMEOUT, "The assistant took too long to answer.");
      },
    });

    try {
      const response = await post(failing.url, { message: "Show flats" });
      const body = await response.json();

      assert.equal(response.status, httpStatus.GATEWAY_TIMEOUT);
      assert.equal(body.success, false);
    } finally {
      await failing.close();
    }
  });

  it("returns 429 when the provider rate limits us", async () => {
    const failing = await startApp({
      answer: async () => {
        throw new AppError(httpStatus.TOO_MANY_REQUESTS, "The assistant is busy right now.");
      },
    });

    try {
      const response = await post(failing.url, { message: "Show flats" });

      assert.equal(response.status, httpStatus.TOO_MANY_REQUESTS);
    } finally {
      await failing.close();
    }
  });
});
