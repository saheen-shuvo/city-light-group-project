import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, describe, it } from "node:test";
import express from "express";
import { AnalyticsQueryZodSchema } from "../chat/chat.admin.validation";
import { createChatRouter } from "../chat/chat.route";
import type { ChatService } from "../chat/chat.service";
import {
  type AnalyticsDb,
  type AnswerEvent,
  answerStats,
  createAnalyticsService,
} from "./analytics.service";

const EVENT: AnswerEvent = {
  started: true,
  fallback: false,
  unanswered: false,
  aiCalls: 0,
  responseMs: 120.4,
  locations: ["gulshan-2", "gulshan-2"],
};

describe("analytics", () => {
  it("turns an answer into totals that carry no identity", () => {
    assert.deepEqual(answerStats({ ...EVENT, aiCalls: 2, project: "a-home" }), [
      ["answer", "", 120],
      ["speed", "lt500"],
      ["conversation", ""],
      ["ai_call", "", 0, 2],
      ["location", "gulshan-2"],
      ["project", "a-home"],
    ]);
  });

  it("records in one statement, and only keeps wording for unanswered questions", async () => {
    let statements = 0;
    const db = { $executeRaw: async () => (statements += 1) } as unknown as AnalyticsDb;
    const service = createAnalyticsService(db);

    await service.recordAnswer({ ...EVENT, question: "do you have a gym" });
    assert.equal(statements, 1);
    await service.recordAnswer({ ...EVENT, unanswered: true, question: "do you have a gym" });
    assert.equal(statements, 3);
  });

  it("never lets a failed write reach the visitor", async () => {
    const db = {
      $executeRaw: async () => {
        throw new Error("down");
      },
    } as unknown as AnalyticsDb;

    await createAnalyticsService(db).recordAnswer(EVENT);
  });

  it("limits the date range", () => {
    const ok = (value: object) => AnalyticsQueryZodSchema.safeParse(value).success;

    assert.equal(ok({}), true);
    assert.equal(ok({ from: "2026-01-01", to: "2026-12-31" }), true);
    assert.equal(ok({ from: "2020-01-01", to: "2026-12-31" }), false);
    assert.equal(ok({ from: "2026-02-02", to: "2026-02-01" }), false);
    assert.equal(ok({ from: "yesterday" }), false);
  });
});

describe("chat answers are measured", () => {
  const events: AnswerEvent[] = [];
  let server: Server;

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("without a session, no wording is passed on", async () => {
    const service: ChatService = {
      answer: async () => ({
        answer: "x",
        language: "en",
        fallback: true,
        unanswered: true,
        sources: [],
        model: "none",
      }),
    };
    const app = express();
    app.use(express.json());
    app.use(
      "/chat",
      createChatRouter({
        service,
        requireSession: false,
        analytics: { recordAnswer: async (event) => void events.push(event) },
      }),
    );
    server = await new Promise((resolve) => {
      const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
    });
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;

    await fetch(`http://127.0.0.1:${port}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "my secret question" }),
    });

    assert.equal(events[0]?.unanswered, true);
    assert.equal(events[0]?.started, true);
    assert.equal(events[0]?.question, undefined);
    assert.doesNotMatch(JSON.stringify(events), /secret/);
  });
});
