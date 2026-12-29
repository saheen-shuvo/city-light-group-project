import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import express from "express";
import httpStatus from "http-status";
import { InquiryStatus, InquiryType } from "../../../prisma/generated/prisma/enums";
import { globalErrorHandler } from "../../middleware/globalErrorHandler";
import type {
  PropertyInquiryRecord,
  PropertyInquiryRepository,
  TPropertyInquiryData,
} from "./property-inquiry.interface";
import {
  createAdminPropertyInquiryRouter,
  createPropertyInquiryRouter,
} from "./property-inquiry.route";
import { createPropertyInquiryService } from "./property-inquiry.service";

const propertyId = "f6e0db1f-e5d1-4fef-a7b2-9ae7ec4e76ce";
const record: PropertyInquiryRecord = {
  id: "0b0f4c1e-0f6a-4a53-9c55-0d9f7b1c2a11",
  type: InquiryType.INTEREST,
  propertyId,
  property: { title: "Beverly", slug: "beverly" },
  fullName: "Buyer",
  email: "buyer@example.com",
  phone: "01700000000",
  message: null,
  preferredDate: null,
  status: InquiryStatus.NEW,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const valid = {
  propertyId,
  fullName: " Buyer ",
  email: "buyer@example.com",
  phone: "01700000000",
  message: "",
};
const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

let created: TPropertyInquiryData | undefined;
let filter: unknown;

const repository: PropertyInquiryRepository = {
  isPropertyPublished: async (id) => id === propertyId,
  create: async (data) => {
    created = data;
    return { id: record.id };
  },
  findMany: async (args) => {
    filter = args.filter;
    return [record];
  },
  count: async () => 1,
  findUnique: async (id) => (id === record.id ? record : null),
  updateStatus: async (_id, status) => ({ ...record, status }),
};

const start = async (router: express.Router) => {
  const app = express();
  app.use(express.json());
  app.use(router);
  app.use(globalErrorHandler);
  const server: Server = await new Promise((resolve) => {
    const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
  });
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;

  return {
    url: `http://127.0.0.1:${port}/`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
};

const send = (url: string, body: unknown, method = "POST") =>
  fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

describe("public property inquiries", () => {
  const service = createPropertyInquiryService(repository);
  let app: Awaited<ReturnType<typeof start>>;

  before(async () => {
    app = await start(createPropertyInquiryRouter({ service, limit: 100 }));
  });
  beforeEach(() => {
    created = undefined;
  });
  after(() => app.close());

  it("saves an interest inquiry with normalized fields", async () => {
    const response = await send(app.url, valid);

    assert.equal(response.status, httpStatus.CREATED);
    assert.deepEqual(created, {
      type: "INTEREST",
      propertyId,
      fullName: "Buyer",
      email: "buyer@example.com",
      phone: "01700000000",
      message: null,
      preferredDate: null,
    });
  });

  it("saves a visit with its date", async () => {
    const preferredDate = inDays(2);
    const response = await send(app.url, { ...valid, type: "VISIT", preferredDate });

    assert.equal(response.status, httpStatus.CREATED);
    assert.equal(created?.preferredDate?.toISOString(), preferredDate);
  });

  it("rejects invalid submissions without saving", async () => {
    for (const change of [
      { email: "nope" },
      { phone: "abc" },
      { fullName: "" },
      { status: "CLOSED" },
      { type: "VISIT" },
      { type: "VISIT", preferredDate: inDays(-1) },
      { type: "VISIT", preferredDate: inDays(400) },
    ]) {
      const response = await send(app.url, { ...valid, ...change });
      assert.equal(response.status, httpStatus.BAD_REQUEST, JSON.stringify(change));
    }
    assert.equal(created, undefined);
  });

  it("answers 404 for unknown or unpublished properties", async () => {
    const response = await send(app.url, { ...valid, propertyId: record.id });

    assert.equal(response.status, httpStatus.NOT_FOUND);
    assert.equal(created, undefined);
  });

  it("limits repeated submissions", async () => {
    const limited = await start(createPropertyInquiryRouter({ service, limit: 1 }));

    try {
      assert.equal((await send(limited.url, valid)).status, httpStatus.CREATED);
      assert.equal((await send(limited.url, valid)).status, httpStatus.TOO_MANY_REQUESTS);
    } finally {
      await limited.close();
    }
  });
});

describe("admin property inquiries", () => {
  const service = createPropertyInquiryService(repository);
  let app: Awaited<ReturnType<typeof start>>;

  before(async () => {
    app = await start(
      createAdminPropertyInquiryRouter({ service, authenticate: (_req, _res, next) => next() }),
    );
  });
  after(() => app.close());

  it("requires an admin", async () => {
    const guarded = await start(createAdminPropertyInquiryRouter({ service }));

    try {
      assert.equal((await fetch(guarded.url)).status, httpStatus.UNAUTHORIZED);
    } finally {
      await guarded.close();
    }
  });

  it("filters by status and type", async () => {
    const response = await fetch(`${app.url}?status=NEW&type=VISIT`);

    assert.equal(response.status, httpStatus.OK);
    assert.deepEqual(filter, { status: "NEW", type: "VISIT" });
    assert.equal((await fetch(`${app.url}?type=OTHER`)).status, httpStatus.BAD_REQUEST);
  });

  it("updates the status and answers 404 for unknown ids", async () => {
    const response = await send(`${app.url}${record.id}/status`, { status: "CLOSED" }, "PATCH");

    assert.equal((await response.json()).data.status, "CLOSED");
    assert.equal((await fetch(app.url + propertyId)).status, httpStatus.NOT_FOUND);
  });
});
