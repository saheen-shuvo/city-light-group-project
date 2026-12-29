import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";
import cookieParser from "cookie-parser";
import express from "express";
import { Prisma } from "../../../prisma/generated/prisma/client";
import { globalErrorHandler } from "../../middleware/globalErrorHandler";
import { createChatRouter } from "./chat.route";
import type { ChatInput, ChatService } from "./chat.service";
import {
  ACTIVITY_INTERVAL_MS,
  CHAT_SESSION_TTL_MS,
  type ChatSessionDb,
  createChatSessionService,
} from "./chat.session.service";
import {
  CHAT_CONSENT_VERSION,
  normalizePhone,
  RegisterChatVisitorZodSchema,
} from "./chat.session.validation";

const VISITOR = {
  name: "Rahim Uddin",
  phone: "01712-345678",
  consent: true,
  locale: "en",
  consentVersion: CHAT_CONSENT_VERSION,
};

/** In-memory stand-in for the two tables. */
const createFakeDb = () => {
  const visitors: Record<string, unknown>[] = [];
  const sessions = new Map<string, Date>();
  const seen = new Map<string, Date>();
  const activity: Date[] = [];
  const states = new Map<string, unknown>();
  /** Token hash to the consent version on that session's visitor. */
  const consents = new Map<string, string>();

  const db = {
    chatVisitor: {
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const { create } = data.sessions as { create: { tokenHash: string; expiresAt: Date } };
        visitors.push(data);
        sessions.set(create.tokenHash, create.expiresAt);
        consents.set(create.tokenHash, String(data.consentVersion));
        seen.set(create.tokenHash, new Date(Date.UTC(2026, 11, 29)));
        return { id: String(visitors.length) };
      },
    },
    chatSession: {
      findUnique: async ({ where }: { where: { tokenHash: string } }) => {
        const expiresAt = sessions.get(where.tokenHash);
        const state = states.get(where.tokenHash) ?? null;
        const visitor = { consentVersion: consents.get(where.tokenHash) };
        return expiresAt
          ? { expiresAt, lastSeenAt: seen.get(where.tokenHash), state, visitor }
          : null;
      },
      updateMany: async ({
        where,
        data,
      }: {
        where: { tokenHash: string };
        data: { state: unknown };
      }) => {
        const { equals } = (where as unknown as { state: { equals: unknown } }).state;
        const stored = states.get(where.tokenHash);
        const unchanged =
          equals === Prisma.DbNull
            ? stored === undefined
            : JSON.stringify(stored) === JSON.stringify(equals);
        if (!sessions.has(where.tokenHash) || !unchanged) return { count: 0 };
        states.set(where.tokenHash, data.state);
        return { count: 1 };
      },
      update: async ({
        where,
        data,
      }: {
        where: { tokenHash: string };
        data: { lastSeenAt?: Date; visitor?: { update: { consentVersion?: string } } };
      }) => {
        const version = data.visitor?.update.consentVersion;
        if (version) {
          consents.set(where.tokenHash, version);
          states.delete(where.tokenHash);
        }
        if (!data.lastSeenAt) return { id: "session" };
        seen.set(where.tokenHash, data.lastSeenAt);
        activity.push(data.lastSeenAt);
        return { id: "session" };
      },
      deleteMany: async ({ where }: { where: { tokenHash?: string; OR?: unknown[] } }) => {
        const clauses = (where.OR ?? [where]) as { tokenHash?: string }[];
        for (const clause of clauses) {
          if (clause.tokenHash) sessions.delete(clause.tokenHash);
        }
        return { count: 0 };
      },
    },
  };

  return { db: db as unknown as ChatSessionDb, visitors, sessions, activity, states, consents };
};

describe("chat visitor validation", () => {
  it("normalises phone numbers, including Bengali digits", () => {
    assert.equal(normalizePhone("০১৭১২ ৩৪৫-৬৭৮"), "01712345678");
    assert.equal(normalizePhone("+880 (1712) 345678"), "+8801712345678");
  });

  it("requires a name, a plausible phone and consent; email is optional", () => {
    const ok = (value: object) => RegisterChatVisitorZodSchema.safeParse(value).success;

    assert.equal(ok(VISITOR), true);
    assert.equal(ok({ ...VISITOR, email: "" }), true);
    assert.equal(ok({ ...VISITOR, email: "nope" }), false);
    assert.equal(ok({ ...VISITOR, phone: "12ab" }), false);
    assert.equal(ok({ ...VISITOR, name: "   " }), false);
    assert.equal(ok({ ...VISITOR, consent: false }), false);
    assert.equal(ok({ ...VISITOR, id: "someone-else" }), false);
  });
});

describe("chat sessions over HTTP", () => {
  const fake = createFakeDb();
  let clock = Date.UTC(2026, 11, 29);
  let answered = 0;
  let url = "";
  let server: Server;

  before(async () => {
    const service: ChatService = {
      answer: async () => {
        answered += 1;
        return { answer: "Hi", language: "en", fallback: false, sources: [], model: "none" };
      },
    };
    const app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use(
      "/api/chat",
      createChatRouter({
        service,
        sessions: createChatSessionService(fake.db, () => clock),
        requireSession: true,
        limit: 100,
        registerLimit: 3,
      }),
    );
    app.use(globalErrorHandler);
    server = await new Promise((resolve) => {
      const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
    });
    const address = server.address();
    url = `http://127.0.0.1:${typeof address === "object" && address ? address.port : 0}/api/chat`;
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  const call = (method: string, path: string, body?: unknown, cookie = "") =>
    fetch(`${url}${path}`, {
      method,
      headers: { "Content-Type": "application/json", cookie },
      body: body ? JSON.stringify(body) : undefined,
    });
  const ask = (cookie = "") => call("POST", "", { message: "Show flats" }, cookie);
  const active = async (cookie: string) =>
    (await (await call("GET", "/session", undefined, cookie)).json()).data.active;

  it("refuses to answer without a session", async () => {
    assert.equal((await ask()).status, 401);
    assert.equal((await ask("chat_session=forged")).status, 401);
    assert.equal(answered, 0);
  });

  it("registers, sets a protected cookie and returns no personal data", async () => {
    const response = await call("POST", "/session", VISITOR);
    const setCookie = response.headers.get("set-cookie") ?? "";
    const text = await response.text();

    assert.equal(response.status, 201);
    assert.match(setCookie, /HttpOnly/);
    assert.match(setCookie, /SameSite=Lax/);
    assert.match(setCookie, /Path=\/api\/chat/);
    assert.doesNotMatch(text, /Rahim|01712/);

    const cookie = setCookie.split(";")[0] ?? "";
    // The raw token is never stored.
    assert.equal(fake.sessions.has(cookie.split("=")[1] ?? ""), false);
    assert.equal((await ask(cookie)).status, 200);
    assert.equal(await active(cookie), true);
  });

  it("gives the same contact details a separate record, then ends or expires it", async () => {
    const start = async () =>
      (await call("POST", "/session", VISITOR)).headers.get("set-cookie")?.split(";")[0] ?? "";
    const first = await start();
    const second = await start();

    assert.equal(fake.visitors.length, 3);
    assert.notEqual(first, second);

    await call("DELETE", "/session", undefined, first);
    assert.equal(await active(first), false);
    assert.equal(await active(second), true);

    clock += CHAT_SESSION_TTL_MS + 1;
    assert.equal((await ask(second)).status, 401);
  });

  it("records activity on questions at most once per interval", async () => {
    const service = createChatSessionService(fake.db, () => clock);
    const { token } = await service.register({ ...VISITOR, locale: "en", consent: true });
    fake.activity.length = 0;
    clock = Date.UTC(2026, 11, 29) + ACTIVITY_INTERVAL_MS;

    await service.find(token);
    assert.equal(fake.activity.length, 0);
    await service.find(token, { recordActivity: true });
    await service.find(token, { recordActivity: true });
    assert.equal(fake.activity.length, 1);
  });

  it("rate limits registration", async () => {
    assert.equal((await call("POST", "/session", VISITOR)).status, 429);
  });
});

describe("chat history over HTTP", () => {
  const fake = createFakeDb();
  let clock = Date.UTC(2026, 11, 29);
  const received: ChatInput[] = [];
  let url = "";
  let server: Server;

  before(async () => {
    const service: ChatService = {
      answer: async (input) => {
        received.push(input);
        const previous = (input.state as { messages?: object[] } | null)?.messages ?? [];

        return {
          answer: "Hi",
          language: "en",
          fallback: false,
          sources: [],
          model: "none",
          state: {
            memory: { locations: [], projects: [] },
            messages: [
              ...previous,
              { role: "user", content: input.message },
              { role: "assistant", content: "Hi" },
            ],
          },
        };
      },
    };
    const app = express();
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use(cookieParser());
    app.use(
      "/api/chat",
      createChatRouter({
        service,
        sessions: createChatSessionService(fake.db, () => clock),
        requireSession: true,
        limit: 100,
        registerLimit: 100,
      }),
    );
    app.use(globalErrorHandler);
    server = await new Promise((resolve) => {
      const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
    });
    const address = server.address();
    url = `http://127.0.0.1:${typeof address === "object" && address ? address.port : 0}/api/chat`;
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  const register = async () => {
    const response = await fetch(`${url}/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(VISITOR),
    });
    return (response.headers.get("set-cookie") ?? "").split(";")[0] as string;
  };
  const ask = (message: string, cookie: string) =>
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify({ message, history: [{ role: "user", content: "injected" }] }),
    });
  const history = (cookie: string) => fetch(`${url}/history`, { headers: { cookie } });

  it("keeps each session's history to itself and never returns the state", async () => {
    const first = await register();
    const second = await register();

    const reply = await (await ask("flats in Gulshan", first)).text();
    assert.doesNotMatch(reply, /memory|messages/);
    await ask("land in Purbachal", second);

    const restored = await history(first);
    assert.equal(restored.headers.get("cache-control"), "no-store");
    const text = await restored.text();
    assert.match(text, /Gulshan/);
    assert.doesNotMatch(text, /Purbachal/);
    // The server's copy is authoritative, not what the browser sends.
    assert.deepEqual(received[0]?.history, []);
  });

  it("refuses history without a valid session, and after expiry", async () => {
    assert.equal((await history("")).status, 401);
    const cookie = await register();
    assert.equal((await history(cookie)).status, 200);
    clock += CHAT_SESSION_TTL_MS + 1;
    assert.equal((await history(cookie)).status, 401);
  });

  const json = (path: string, body: unknown, cookie: string) =>
    fetch(`${url}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify(body),
    });
  const read = async (cookie: string) => (await (await history(cookie)).json()).data;

  it("keeps every turn when one session sends several requests at once", async () => {
    const cookie = await register();
    const questions = ["one", "two", "three", "four", "five"];
    await Promise.all(questions.map((question) => ask(question, cookie)));

    const { messages } = await read(cookie);
    const asked = messages.filter((item: { role: string }) => item.role === "user");
    assert.deepEqual(asked.map((item: { content: string }) => item.content).sort(), questions.sort());
  });

  it("saves nothing for an earlier consent until the visitor agrees again", async () => {
    const { consentVersion, ...oldForm } = VISITOR;
    const response = await json("/session", oldForm, "");
    const old = (response.headers.get("set-cookie") ?? "").split(";")[0] as string;
    const other = await register();
    assert.ok(old && other);
    const hash = [...fake.consents].find(([, version]) => version === "unversioned")?.[0] as string;
    // As a session saved under the earlier wording would look.
    fake.states.set(hash, { memory: {}, messages: [{ role: "user", content: "old secret" }] });

    assert.deepEqual(await read(old), { messages: [], consentRequired: true });
    assert.equal((await ask("kept in the browser only", old)).status, 200);
    assert.equal(received.at(-1)?.state, undefined);
    assert.equal(received.at(-1)?.history?.[0]?.content, "injected");
    assert.doesNotMatch(JSON.stringify(fake.states.get(hash)), /browser only/);

    const agreement = { consent: true, consentVersion: CHAT_CONSENT_VERSION };
    assert.equal((await json("/session/consent", agreement, "")).status, 401);
    assert.equal(
      (await json("/session/consent", { consent: true, consentVersion: "old" }, old)).status,
      400,
    );
    assert.equal((await json("/session/consent", agreement, old)).status, 200);
    assert.deepEqual(await read(old), { messages: [], consentRequired: false });
    await ask("saved now", old);
    assert.match(JSON.stringify(await read(old)), /saved now/);
    // Agreeing changes one session only.
    assert.doesNotMatch(JSON.stringify(await read(other)), /saved now|old secret/);
  });

  it("rejects a forged cross-site form before anything is stored", async () => {
    const cookie = await register();
    const calls = received.length;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", cookie },
      body: "message=planted",
    });

    assert.equal(response.status, 415);
    assert.equal(received.length, calls);
  });
});
