import assert from "node:assert/strict";
import http from "node:http";
import { after, before, describe, it } from "node:test";
import { ChatProviderError, createOpenRouterClient, parseRetryAfter } from "./chat.openrouter";

type MockMode = "ok" | "rate_limited" | "slow" | "upstream";

let mode: MockMode = "ok";
let lastBody: { model?: string; messages?: unknown[] } = {};
let lastAuth: string | undefined;
let lastTitle: string | null = null;

const server = http.createServer((req, res) => {
  let raw = "";
  req.on("data", (chunk) => {
    raw += chunk;
  });

  req.on("end", () => {
    lastBody = JSON.parse(raw || "{}");
    lastAuth = req.headers.authorization;
    lastTitle = req.headers["x-title"] as string | null;

    if (mode === "ok") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ choices: [{ message: { content: "  Hello from mock  " } }] }));
      return;
    }

    if (mode === "rate_limited") {
      res.writeHead(429, { "Content-Type": "application/json", "Retry-After": "7" });
      res.end(JSON.stringify({ error: { message: "too many requests" } }));
      return;
    }

    if (mode === "slow") {
      const timer = setTimeout(() => {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ choices: [{ message: { content: "late" } }] }));
      }, 300);
      res.on("close", () => clearTimeout(timer));
      return;
    }

    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: { message: "boom" } }));
  });
});

server.on("clientError", () => {});

let baseUrl = "";

before(async () => {
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  baseUrl = `http://127.0.0.1:${port}/api/v1`;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

const makeClient = (overrides: Partial<Parameters<typeof createOpenRouterClient>[0]> = {}) =>
  createOpenRouterClient({
    apiKey: "test-key",
    baseUrl,
    model: "openrouter/free",
    timeoutMs: 2_000,
    appName: "City Light Properties Assistant",
    ...overrides,
  });

describe("chat.openrouter", () => {
  it("sends the configured model and returns the trimmed answer", async () => {
    mode = "ok";
    const client = makeClient();

    const content = await client.complete([{ role: "user", content: "hello" }]);

    assert.equal(content, "Hello from mock");
    assert.equal(lastBody.model, "openrouter/free");
    assert.equal(lastAuth, "Bearer test-key");
    assert.equal(lastTitle, "City Light Properties Assistant");
  });

  it("maps a 429 response to a rate_limited error with Retry-After", async () => {
    mode = "rate_limited";
    const client = makeClient();

    await assert.rejects(
      () => client.complete([{ role: "user", content: "hello" }]),
      (error: unknown) => {
        assert.ok(error instanceof ChatProviderError);
        assert.equal(error.kind, "rate_limited");
        assert.equal(error.retryAfterSeconds, 7);
        return true;
      },
    );
  });

  it("aborts and reports a timeout when the provider is too slow", async () => {
    mode = "slow";
    const client = makeClient({ timeoutMs: 60 });

    await assert.rejects(
      () => client.complete([{ role: "user", content: "hello" }]),
      (error: unknown) => {
        assert.ok(error instanceof ChatProviderError);
        assert.equal(error.kind, "timeout");
        return true;
      },
    );
  });

  it("honours a per-request timeout", async () => {
    mode = "slow";

    await assert.rejects(
      makeClient().complete([{ role: "user", content: "hi" }], { timeoutMs: 50 }),
      (error: unknown) => error instanceof ChatProviderError && error.kind === "timeout",
    );
  });

  it("maps other provider failures to an upstream error", async () => {
    mode = "upstream";
    const client = makeClient();

    await assert.rejects(
      () => client.complete([{ role: "user", content: "hello" }]),
      (error: unknown) => {
        assert.ok(error instanceof ChatProviderError);
        assert.equal(error.kind, "upstream");
        assert.equal(error.status, 500);
        return true;
      },
    );
  });

  it("reports not_configured without calling the provider when the key is missing", async () => {
    mode = "ok";
    let called = false;
    const client = makeClient({
      apiKey: undefined,
      fetchImpl: (async () => {
        called = true;
        throw new Error("should not be called");
      }) as unknown as typeof fetch,
    });

    await assert.rejects(
      () => client.complete([{ role: "user", content: "hello" }]),
      (error: unknown) => {
        assert.ok(error instanceof ChatProviderError);
        assert.equal(error.kind, "not_configured");
        return true;
      },
    );
    assert.equal(called, false);
  });

  it("clamps the Retry-After header", () => {
    assert.equal(parseRetryAfter("7"), 7);
    assert.equal(parseRetryAfter(null), 5);
    assert.equal(parseRetryAfter("0"), 5);
    assert.equal(parseRetryAfter("not-a-number"), 5);
    assert.equal(parseRetryAfter("9999"), 60);
  });
});
