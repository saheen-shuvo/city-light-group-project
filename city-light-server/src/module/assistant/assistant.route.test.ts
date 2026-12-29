import assert from "node:assert/strict";
import express from "express";
import type { Server } from "node:http";
import { describe, it } from "node:test";
import httpStatus from "http-status";
import { globalErrorHandler } from "../../middleware/globalErrorHandler";
import { createAssistantRouter } from "./assistant.route";
import type { AssistantService } from "./assistant.service";

describe("POST /api/assistant/ask rate limiting", () => {
  it("blocks requests over the per-IP limit before touching the database", async () => {
    let calls = 0;
    const service = {
      ask: async () => {
        calls += 1;
        return {};
      },
    } as unknown as AssistantService;

    const app = express();
    app.use(express.json());
    app.use("/api/assistant", createAssistantRouter({ service, limit: 2, windowMs: 60_000 }));
    app.use(globalErrorHandler);

    const server: Server = await new Promise((resolve) => {
      const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
    });
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;

    const post = () =>
      fetch(`http://127.0.0.1:${port}/api/assistant/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: "Show flats" }),
      });

    try {
      assert.equal((await post()).status, httpStatus.OK);
      assert.equal((await post()).status, httpStatus.OK);

      const blocked = await post();
      assert.equal(blocked.status, httpStatus.TOO_MANY_REQUESTS);
      assert.ok(Number(blocked.headers.get("retry-after")) >= 1);
      assert.equal(calls, 2);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});
