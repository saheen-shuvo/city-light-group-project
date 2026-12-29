import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";
import express, { type RequestHandler } from "express";
import { globalErrorHandler } from "../../middleware/globalErrorHandler";
import { confirmation } from "./lead.controller";
import { createAdminLeadRouter } from "./lead.route";
import { buildLeadWhere, createLeadService, type LeadDb, type LeadService, openKey } from "./lead.service";
import { CreateLeadZodSchema, dhakaDate, LEAD_CONSENT_VERSION } from "./lead.validation";

const NOW = Date.parse("2026-12-29T12:00:00Z");
const REQUEST = {
  type: "SITE_VISIT" as const,
  consent: true as const,
  consentVersion: LEAD_CONSENT_VERSION as typeof LEAD_CONSENT_VERSION,
  locale: "en" as const,
};

const createDb = (consentVersion = "2026-12-v2") => {
  const leads: Record<string, unknown>[] = [];
  const notes: string[] = [];
  const visitor = { id: "v1" };
  const db = {
    chatSession: {
      findUnique: async () => ({
        state: {
          memory: { locations: ["gulshan-2"], type: "RESIDENTIAL", projects: ["a-home"] },
          messages: [],
        },
        visitor: {
          id: visitor.id,
          fullName: "Rahim",
          phone: "01712345678",
          email: null,
          consentVersion,
        },
      }),
    },
    property: {
      findFirst: async ({ where }: { where: { slug: string } }) =>
        where.slug === "a-home" ? { id: "p1", title: "A Home" } : null,
    },
    salesLead: {
      create: async ({ data }: { data: Record<string, unknown> }) => {
        if (leads.some((lead) => lead.openKey === data.openKey)) {
          throw Object.assign(new Error("unique"), { code: "P2002" });
        }
        leads.push(data);
        return { id: "l1" };
      },
      findUnique: async () => ({ id: "l1", _count: { notes: notes.length } }),
      update: async ({ data }: { data: { notes: { create: { body: string } } } }) => {
        notes.push(data.notes.create.body);
        return { id: "l1" };
      },
    },
  };
  const service = createLeadService(db as unknown as LeadDb, {
    locations: async () => [{ slug: "gulshan-2", name: "Gulshan 2" }],
    now: () => NOW,
  });

  return { service, leads, notes, visitor };
};

describe("lead requests", () => {
  it("needs consent to the current wording and accepts no contact details", () => {
    const ok = (value: object) => CreateLeadZodSchema.safeParse(value).success;

    assert.equal(ok(REQUEST), true);
    assert.equal(ok({ ...REQUEST, consent: false }), false);
    assert.equal(ok({ ...REQUEST, consentVersion: "old" }), false);
    assert.equal(ok({ ...REQUEST, phone: "01999999999" }), false);
    assert.equal(ok({ ...REQUEST, preferredDate: "2020-01-01" }), false);
    assert.equal(ok({ ...REQUEST, preferredDate: "2026-13-45" }), false);
  });

  it("takes contact details and preferences from the server's records", async () => {
    const { service, leads } = createDb();
    await service.submit("hash", { ...REQUEST, propertySlug: "a-home" });

    assert.equal(leads[0]?.phone, "01712345678");
    assert.equal(leads[0]?.propertyTitle, "A Home");
    assert.equal(leads[0]?.requirements, "Looking for: residential, Gulshan 2. Shown: a-home");
    await assert.rejects(service.submit("hash", { ...REQUEST, propertySlug: "draft" }));
  });

  it("leaves preferences out if the chat was not agreed to be saved", async () => {
    const { service, leads } = createDb("unversioned");
    await service.submit("hash", REQUEST);

    assert.equal(leads[0]?.requirements, null);
  });

  it("adds a repeat to the open lead instead of filing another", async () => {
    const { service, leads, notes } = createDb();
    await service.submit("hash", REQUEST);
    await service.submit("hash", { ...REQUEST, message: "after 5pm" });
    await service.submit("hash", { ...REQUEST, type: "SUPPORT" });

    assert.equal(leads.length, 2);
    assert.match(notes[0] ?? "", /after 5pm/);
  });

  it("never merges two visitors who give the same phone number", async () => {
    const { service, leads, notes, visitor } = createDb();
    await service.submit("hash", REQUEST);
    visitor.id = "v2";
    await service.submit("hash", { ...REQUEST, message: "someone else" });

    assert.equal(leads.length, 2);
    assert.equal(notes.length, 0);
    assert.notEqual(openKey("v1", "SUPPORT", null), openKey("v2", "SUPPORT", null));
  });

  it("writes status, assignment and date changes with the lead, once", async () => {
    const written: { notes?: { create: { kind: string; authorName: string; body: string } } }[] = [];
    const db = {
      salesLead: {
        findUnique: async () => ({
          status: "NEW",
          type: "SUPPORT",
          propertyId: null,
          visitorId: "v1",
          followUpAt: null,
          assignedTo: null,
        }),
        update: async ({ data }: { data: (typeof written)[number] }) => {
          written.push(data);
          return {};
        },
      },
      admin: { findFirst: async () => ({ id: "a1", name: "Nadia" }) },
    };
    const service = createLeadService(db as unknown as LeadDb);

    await service.update("l1", { status: "CONTACTED", assignedToId: "a1" }, "Owner");
    await service.update("l1", { status: "NEW" }, "Owner");

    assert.equal(written.length, 1);
    assert.deepEqual(written[0]?.notes?.create, {
      kind: "CHANGE",
      authorName: "Owner",
      body: "Status: NEW → CONTACTED. Assigned: nobody → Nadia",
    });
  });

  it("never calls a visit confirmed", () => {
    for (const locale of ["en", "bn"] as const) {
      assert.match(confirmation({ type: "SITE_VISIT", locale }), /not a confirmed|নিশ্চিত বুকিং নয়/);
    }
  });

  it("filters follow-ups by the Dhaka day and skips closed leads", () => {
    const today = dhakaDate(Date.parse("2026-12-29T19:00:00Z"));
    assert.equal(today.toISOString(), "2026-12-30T00:00:00.000Z");
    const where = buildLeadWhere({ followUp: "overdue", assignedToId: "unassigned" }, today);
    assert.deepEqual(where.followUpAt, { lt: today });
    assert.equal(where.assignedToId, null);
    assert.ok(where.AND);
  });
});

describe("admin lead routes", () => {
  const servers: Server[] = [];
  let open = "";
  let locked = "";
  const service = {
    search: async () => ({ leads: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } }),
    get: async () => {
      throw new Error("relation sales_leads: Rahim 01712345678");
    },
  } as unknown as LeadService;

  const start = async (authenticate?: RequestHandler) => {
    const app = express();
    app.use(express.json());
    app.use("/leads", createAdminLeadRouter({ service, authenticate }));
    app.use(globalErrorHandler);
    const server: Server = await new Promise((resolve) => {
      const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
    });
    servers.push(server);
    const address = server.address();

    return `http://127.0.0.1:${typeof address === "object" && address ? address.port : 0}/leads`;
  };

  before(async () => {
    open = await start((_req, _res, next) => next());
    locked = await start();
  });

  after(async () => {
    await Promise.all(servers.map((server) => new Promise((done) => server.close(done))));
  });

  it("refuses every route without an admin", async () => {
    const id = "00000000-0000-4000-8000-000000000000";
    for (const [method, path] of [
      ["POST", "/search"],
      ["GET", "/assignees"],
      ["GET", `/${id}`],
      ["PATCH", `/${id}`],
      ["POST", `/${id}/notes`],
      ["DELETE", `/${id}`],
    ]) {
      const response = await fetch(`${locked}${path}`, { method });
      assert.equal(response.status, 401, `${method} ${path}`);
    }
  });

  it("requires JSON, forbids caching and hides database errors", async () => {
    assert.equal((await fetch(`${open}/search`, { method: "POST" })).status, 415);
    const list = await fetch(`${open}/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    assert.equal(list.headers.get("cache-control"), "no-store");
    const failed = await fetch(`${open}/00000000-0000-4000-8000-000000000000`);
    assert.equal(failed.status, 500);
    assert.doesNotMatch(await failed.text(), /Rahim|01712|sales_leads/);
  });
});
