import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";
import express from "express";
import httpStatus from "http-status";
import { LandInquiryStatus } from "../../../prisma/generated/prisma/enums";
import { globalErrorHandler } from "../../middleware/globalErrorHandler";
import { notFound } from "../../middleware/notFound";
import type {
  LandInquiryRecord,
  LandInquiryRepository,
  LandInquiryService,
} from "./land-inquiry.interface";
import { createAdminLandInquiryRouter, createLandInquiryRouter } from "./land-inquiry.route";
import { createLandInquiryService } from "./land-inquiry.service";

const validPayload = {
  fullName: "Land Owner",
  propertyCategory: "residential",
  landAddress: "  Test address  ",
  location: "mirpur-12",
  phone: " 01700000000 ",
  landSizeKatha: "12.5",
  email: " owner@example.com ",
};

const record: LandInquiryRecord = {
  id: "f6e0db1f-e5d1-4fef-a7b2-9ae7ec4e76ce",
  fullName: "Land Owner",
  propertyCategory: "residential",
  landAddress: "Test address",
  location: "mirpur-12",
  phone: "01700000000",
  landSizeKatha: "12.5",
  email: "owner@example.com",
  status: LandInquiryStatus.NEW,
  createdAt: new Date("2026-12-27T12:00:00.000Z"),
  updatedAt: new Date("2026-12-27T12:00:00.000Z"),
};

const createRepository = (
  overrides: Partial<LandInquiryRepository> = {},
): LandInquiryRepository => ({
  create: async () => ({
    id: "f6e0db1f-e5d1-4fef-a7b2-9ae7ec4e76ce",
  }),
  findMany: async () => [],
  count: async () => 0,
  findUnique: async () => null,
  updateStatus: async () => {
    throw new Error("Unexpected status update");
  },
  ...overrides,
});

const createFakeService = (): LandInquiryService => ({
  create: async () => ({
    id: "f6e0db1f-e5d1-4fef-a7b2-9ae7ec4e76ce",
  }),
  getAll: async () => ({
    inquiries: [] as LandInquiryRecord[],
    meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
  }),
  getById: async () => {
    throw new Error("Unexpected inquiry lookup");
  },
  updateStatus: async () => {
    throw new Error("Unexpected status update");
  },
});

const startApp = async (router: express.Router, path: string) => {
  const app = express();
  app.use(express.json());
  app.use(path, router);
  app.use(notFound);
  app.use(globalErrorHandler);

  const server: Server = await new Promise((resolve) => {
    const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
  });
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;

  return {
    url: `http://127.0.0.1:${port}${path}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
};

const post = (url: string, body: unknown) =>
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

describe("land inquiry public route", () => {
  let app: Awaited<ReturnType<typeof startApp>>;
  let created: unknown;

  before(async () => {
    const repository = createRepository({
      create: async (data) => {
        created = data;
        return { id: "f6e0db1f-e5d1-4fef-a7b2-9ae7ec4e76ce" };
      },
    });
    app = await startApp(
      createLandInquiryRouter({
        service: createLandInquiryService(repository),
        limit: 100,
        windowMs: 60_000,
      }),
      "/api/land-inquiries",
    );
  });

  after(async () => {
    await app.close();
  });

  it("accepts a valid submission and persists normalized fields", async () => {
    const response = await post(app.url, validPayload);
    const body = await response.json();

    assert.equal(response.status, httpStatus.CREATED);
    assert.equal(body.success, true);
    assert.equal(body.data.id, "f6e0db1f-e5d1-4fef-a7b2-9ae7ec4e76ce");
    assert.deepEqual(created, {
      fullName: "Land Owner",
      propertyCategory: "residential",
      landAddress: "Test address",
      location: "mirpur-12",
      phone: "01700000000",
      landSizeKatha: 12.5,
      email: "owner@example.com",
    });
  });

  it("rejects missing required fields", async () => {
    const response = await post(app.url, {});
    const body = await response.json();

    assert.equal(response.status, httpStatus.BAD_REQUEST);
    assert.equal(body.success, false);
  });

  it("normalizes empty optional fields", async () => {
    const response = await post(app.url, {
      ...validPayload,
      landAddress: " ",
      location: "",
      landSizeKatha: "",
      email: "",
    });

    assert.equal(response.status, httpStatus.CREATED);
    assert.deepEqual(created, {
      fullName: "Land Owner",
      propertyCategory: "residential",
      landAddress: null,
      location: null,
      phone: "01700000000",
      landSizeKatha: null,
      email: null,
    });
  });

  it("rejects invalid email, category, location and land size", async () => {
    const invalidCases = [
      { ...validPayload, email: "invalid" },
      { ...validPayload, propertyCategory: "commercial" },
      { ...validPayload, location: "unknown" },
      { ...validPayload, landSizeKatha: "-1" },
    ];

    for (const payload of invalidCases) {
      const response = await post(app.url, payload);
      assert.equal(response.status, httpStatus.BAD_REQUEST);
    }
  });

  it("rejects clients that attempt to assign protected fields", async () => {
    const response = await post(app.url, {
      ...validPayload,
      id: "f6e0db1f-e5d1-4fef-a7b2-9ae7ec4e76ce",
      status: "CLOSED",
      createdAt: "2026-12-27T12:00:00.000Z",
    });

    assert.equal(response.status, httpStatus.BAD_REQUEST);
  });
});

describe("land inquiry rate limiting", () => {
  let app: Awaited<ReturnType<typeof startApp>>;

  before(async () => {
    app = await startApp(
      createLandInquiryRouter({
        service: createLandInquiryService(createRepository()),
        limit: 1,
        windowMs: 60_000,
      }),
      "/api/land-inquiries",
    );
  });

  after(async () => {
    await app.close();
  });

  it("limits repeated public submissions per IP", async () => {
    const first = await post(app.url, validPayload);
    const second = await post(app.url, validPayload);

    assert.equal(first.status, httpStatus.CREATED);
    assert.equal(second.status, httpStatus.TOO_MANY_REQUESTS);
  });
});

describe("admin land inquiry route", () => {
  let app: Awaited<ReturnType<typeof startApp>>;

  before(async () => {
    app = await startApp(
      createAdminLandInquiryRouter({ service: createFakeService() }),
      "/api/admin/land-inquiries",
    );
  });

  after(async () => {
    await app.close();
  });

  it("rejects unauthorized admin access", async () => {
    const response = await fetch(app.url);
    const body = await response.json();

    assert.equal(response.status, httpStatus.UNAUTHORIZED);
    assert.equal(body.success, false);
  });
});

describe("authorized admin land inquiry routes", () => {
  let app: Awaited<ReturnType<typeof startApp>>;
  let listQuery: unknown;
  let detailId: unknown;
  let statusUpdate: unknown;

  before(async () => {
    const service = createFakeService();
    service.getAll = async (query) => {
      listQuery = query;
      return {
        inquiries: [record],
        meta: { page: 2, limit: 5, total: 6, totalPages: 2 },
      };
    };
    service.getById = async (id) => {
      detailId = id;
      return record;
    };
    service.updateStatus = async (id, payload) => {
      statusUpdate = { id, status: payload.status };
      return { ...record, status: payload.status };
    };

    app = await startApp(
      createAdminLandInquiryRouter({
        service,
        authenticate: (_req, _res, next) => next(),
      }),
      "/api/admin/land-inquiries",
    );
  });

  after(async () => {
    await app.close();
  });

  it("validates pagination and status filtering", async () => {
    const response = await fetch(`${app.url}?page=2&limit=5&status=CONTACTED`);
    const body = await response.json();

    assert.equal(response.status, httpStatus.OK);
    assert.equal(body.success, true);
    assert.deepEqual(listQuery, {
      page: 2,
      limit: 5,
      status: LandInquiryStatus.CONTACTED,
    });
  });

  it("rejects invalid pagination and status filters", async () => {
    const invalidQueries = ["?page=0", "?limit=101", "?status=UNKNOWN"];

    for (const query of invalidQueries) {
      const response = await fetch(`${app.url}${query}`);
      assert.equal(response.status, httpStatus.BAD_REQUEST);
    }
  });

  it("returns inquiry details", async () => {
    const response = await fetch(`${app.url}/${record.id}`);
    const body = await response.json();

    assert.equal(response.status, httpStatus.OK);
    assert.equal(body.data.id, record.id);
    assert.equal(detailId, record.id);
  });

  it("updates an inquiry status", async () => {
    const response = await fetch(`${app.url}/${record.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: LandInquiryStatus.CLOSED }),
    });
    const body = await response.json();

    assert.equal(response.status, httpStatus.OK);
    assert.equal(body.data.status, LandInquiryStatus.CLOSED);
    assert.deepEqual(statusUpdate, {
      id: record.id,
      status: LandInquiryStatus.CLOSED,
    });
  });

  it("rejects an invalid status update", async () => {
    const response = await fetch(`${app.url}/${record.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "UNKNOWN" }),
    });

    assert.equal(response.status, httpStatus.BAD_REQUEST);
  });

  it("rejects an invalid inquiry id", async () => {
    const response = await fetch(`${app.url}/invalid-id`);

    assert.equal(response.status, httpStatus.BAD_REQUEST);
  });
});
