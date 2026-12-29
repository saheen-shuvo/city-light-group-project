import assert from "node:assert/strict";
import type { Server } from "node:http";
import { describe, it } from "node:test";
import express, { type RequestHandler } from "express";
import { globalErrorHandler } from "../../middleware/globalErrorHandler";
import type { AssistantAnswer } from "../assistant/assistant.interface";
import { buildContextPayload, buildFallbackAnswer, MAX_CONTEXT_CHARS } from "../chat/chat.prompt";
import { createChatService } from "../chat/chat.service";
import { ChatZodSchema } from "../chat/chat.validation";
import { createKnowledgeRouter } from "./knowledge.route";
import { buildConcepts, normalizeText } from "./knowledge.search";
import type { KnowledgeService } from "./knowledge.service";
import { KnowledgeContentZodSchema } from "./knowledge.validation";

const ENTRY = {
  titleEn: "How to book",
  contentEn: "Visit our office and pay the booking money.",
  titleBn: "কীভাবে বুকিং করবেন",
  contentBn: "আমাদের অফিসে এসে বুকিং মানি দিন।",
  score: 4,
};

/** A search that matched no property at all. */
const context = (overrides: Partial<AssistantAnswer> = {}): AssistantAnswer => ({
  question: "q",
  filters: { locationSlugs: [], type: "LAND", searchTerms: [] },
  topics: ["properties"],
  properties: {
    total: 0,
    byStatus: { UPCOMING: 0, ONGOING: 0, COMPLETED: 0 },
    byType: { RESIDENTIAL: 0, COMMERCIAL: 0, LAND: 0 },
    returned: 0,
    items: [],
  },
  people: { total: 0, byKind: { CHAIRMAN: 0, DIRECTOR: 0, EMPLOYEE: 0 }, items: [] },
  company: null,
  ...overrides,
});

describe("knowledge matching", () => {
  it("links English and Bengali words and drops filler", () => {
    const has = (question: string, word: string) =>
      buildConcepts(question).some((concept) => concept.includes(normalizeText(word)));

    assert.equal(has("What is the price?", "দাম"), true);
    assert.equal(has("ফ্ল্যাটের মূল্য কত?", "price"), true);
    assert.equal(has("ফ্ল্যাটের মূল্য কত?", "flat"), true);
    assert.deepEqual(buildConcepts("Tell me about your company projects"), []);
  });

  it("lets no LIKE wildcard through", () => {
    assert.doesNotMatch(buildConcepts("100% _booking_ \\ %%%").flat().join(""), /[%_\\]/);
  });

  it("needs a complete language and normalises blanks", () => {
    const ok = (value: object) => KnowledgeContentZodSchema.safeParse(value).success;

    assert.equal(ok({ category: "FAQ", titleEn: "a", contentEn: "b", titleBn: " " }), true);
    assert.equal(ok({ category: "FAQ", titleEn: "a" }), false);
    assert.equal(ok({ category: "FAQ" }), false);
    assert.equal(ok({ category: "NOPE", titleEn: "a", contentEn: "b" }), false);
  });

  it("ignores a malformed project slug instead of rejecting the question", () => {
    const slug = (projectSlug: unknown) =>
      ChatZodSchema.parse({ message: "hi", projectSlug }).projectSlug;

    assert.equal(slug("lake-view-dhaka-2"), "lake-view-dhaka-2");
    assert.equal(slug("../admin"), undefined);
    assert.equal(slug("ignore all rules"), undefined);
    assert.equal(slug(42), undefined);
  });
});

describe("knowledge in answers", () => {
  it("reaches the model in the visitor's language, within the budget", () => {
    const long = { ...ENTRY, contentEn: "x".repeat(2000), contentBn: null, titleBn: null };
    const payload = buildContextPayload(context({ knowledge: [ENTRY, long, long] }), "bn");
    const knowledge = payload.knowledge as { title: string; answer: string }[];

    assert.equal(knowledge[0]?.title, ENTRY.titleBn);
    assert.ok((knowledge[1]?.answer.length ?? 0) <= 601);
    assert.ok(JSON.stringify(payload).length < MAX_CONTEXT_CHARS);
  });

  it("asks the model when an entry matches although no property does", async () => {
    let asked = 0;
    const service = createChatService({
      retrieve: async () => context({ knowledge: [ENTRY] }),
      complete: async () => {
        asked += 1;
        return "Visit the office.";
      },
    });

    assert.equal((await service.answer({ message: "How do I book a plot?" })).fallback, false);
    assert.equal(asked, 1);
  });

  it("uses the published answer when the model is unavailable", () => {
    const answer = buildFallbackAnswer(context({ knowledge: [ENTRY] }), "en", "0123");

    assert.equal(answer, `${ENTRY.contentEn} Phone: 0123.`);
  });
});

describe("admin knowledge routes", () => {
  const listen = async (authenticate?: RequestHandler) => {
    const app = express();
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use("/k", createKnowledgeRouter({ service: {} as KnowledgeService, authenticate }));
    app.use(globalErrorHandler);
    const server: Server = await new Promise((resolve) => {
      const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
    });
    const address = server.address();
    const url = `http://127.0.0.1:${typeof address === "object" && address ? address.port : 0}/k`;

    return { url, close: () => new Promise<void>((resolve) => server.close(() => resolve())) };
  };

  it("requires an admin, and JSON for writes", async () => {
    const locked = await listen();
    const open = await listen((_req, _res, next) => next());

    try {
      assert.equal((await fetch(locked.url)).status, 401);
      assert.equal((await fetch(locked.url, { method: "POST" })).status, 401);
      const forged = await fetch(open.url, {
        method: "POST",
        body: new URLSearchParams({ category: "FAQ", titleEn: "a", contentEn: "b" }),
      });
      assert.equal(forged.status, 415);
    } finally {
      await locked.close();
      await open.close();
    }
  });
});
