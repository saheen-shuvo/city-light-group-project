import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";
import express, { type RequestHandler } from "express";
import { globalErrorHandler } from "../../middleware/globalErrorHandler";
import { AppError } from "../../utils/AppError";
import { createAdminChatRouter } from "./chat.admin.route";
import { buildVisitorWhere, type ChatAdminService, startOfDhakaDay } from "./chat.admin.service";
import { type ChatRetentionDb, createChatRetention } from "./chat.retention";

describe("chat admin queries", () => {
  it("starts the day at midnight in Dhaka", () => {
    assert.equal(
      startOfDhakaDay(Date.parse("2026-12-29T17:59:00Z")).toISOString(),
      "2026-12-28T18:00:00.000Z",
    );
    assert.equal(
      startOfDhakaDay(Date.parse("2026-12-29T18:00:00Z")).toISOString(),
      "2026-12-29T18:00:00.000Z",
    );
  });

  it("searches name and email, and phone only for number-like input", () => {
    assert.equal(buildVisitorWhere("rahim").OR?.length, 2);
    assert.deepEqual(buildVisitorWhere("+880 1712-345678").OR?.[2], {
      phone: { contains: "01712345678" },
    });
    assert.deepEqual(buildVisitorWhere(""), {});
  });
});

describe("chat retention", () => {
  const run = async (retentionDays: number) => {
    const wheres: unknown[] = [];
    const table = {
      deleteMany: async ({ where }: { where: unknown }) => {
        wheres.push(where);
        return { count: 1 };
      },
    };
    const db = {
      chatSession: table,
      chatVisitor: table,
      salesLead: table,
      chatDailyStat: table,
      unansweredQuestion: table,
    } as unknown as ChatRetentionDb;
    const now = Date.parse("2026-12-29T00:00:00Z");
    const retention = createChatRetention(db, { retentionDays, now: () => now });
    await retention.purgeIfDue();
    await retention.purgeIfDue();

    return wheres;
  };

  it("purges expired sessions and inactive visitors, at most once an hour", async () => {
    assert.deepEqual(await run(30), [
      { expiresAt: { lte: new Date("2026-12-29T00:00:00Z") } },
      { lastActivityAt: { lt: new Date("2026-11-29T00:00:00Z") } },
      {
        updatedAt: { lt: new Date("2026-11-29T00:00:00Z") },
        OR: [{ followUpAt: null }, { followUpAt: { lt: new Date("2026-12-29T00:00:00Z") } }],
      },
      { day: { lt: new Date("2025-11-29T00:00:00Z") }, metric: { not: "visit" } },
      { lastAskedAt: { lt: new Date("2026-09-30T00:00:00Z") } },
    ]);
  });

  it("keeps visitors when retention is 0", async () => {
    // Sessions, plus the totals, which have their own limits.
    assert.equal((await run(0)).length, 3);
  });
});

describe("admin chat routes", () => {
  const calls: string[] = [];
  const service = {
    overview: async () => {
      throw new Error("relation chat_visitors: Rahim 01712345678");
    },
    search: async () => ({ visitors: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } }),
    remove: async (id: string) => {
      calls.push(id);
      throw new AppError(404, "Visitor not found");
    },
    cleanup: async () => ({ sessions: 0, visitors: 0 }),
  } as unknown as ChatAdminService;
  const allow: RequestHandler = (_req, _res, next) => next();
  const servers: Server[] = [];
  let url = "";
  let lockedUrl = "";

  const start = async (authenticate?: RequestHandler) => {
    const app = express();
    app.use(express.json());
    app.use("/chat", createAdminChatRouter({ service, authenticate }));
    app.use(globalErrorHandler);
    const server: Server = await new Promise((resolve) => {
      const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
    });
    servers.push(server);
    const address = server.address();

    return `http://127.0.0.1:${typeof address === "object" && address ? address.port : 0}/chat`;
  };

  before(async () => {
    url = await start(allow);
    lockedUrl = await start();
  });
  after(async () => {
    await Promise.all(servers.map((s) => new Promise<void>((resolve) => s.close(() => resolve()))));
  });

  it("requires an admin login on every route", async () => {
    for (const [method, path] of [
      ["GET", "/overview"],
      ["POST", "/visitors/search"],
      ["DELETE", "/visitors/0b0e8f3e-6f57-4f39-9a53-2f8f2d2a4b11"],
      ["POST", "/cleanup"],
    ]) {
      assert.equal((await fetch(`${lockedUrl}${path}`, { method })).status, 401, path);
    }
  });

  it("never returns or logs database error text", async (t) => {
    const logged: unknown[] = [];
    t.mock.method(console, "error", (...args: unknown[]) => logged.push(...args));
    const response = await fetch(`${url}/overview`);

    assert.equal(response.status, 500);
    assert.doesNotMatch(await response.text(), /Rahim|01712/);
    assert.doesNotMatch(logged.map(String).join(" ") + JSON.stringify(logged), /Rahim|01712/);
  });

  it("validates ids, reports a missing visitor and rejects form posts", async () => {
    assert.equal((await fetch(`${url}/visitors/nope`, { method: "DELETE" })).status, 400);
    const missing = await fetch(`${url}/visitors/0b0e8f3e-6f57-4f39-9a53-2f8f2d2a4b11`, {
      method: "DELETE",
    });
    assert.equal(missing.status, 404);
    assert.equal(calls.length, 1);
    assert.equal((await fetch(`${url}/cleanup`, { method: "POST" })).status, 415);
  });
});
