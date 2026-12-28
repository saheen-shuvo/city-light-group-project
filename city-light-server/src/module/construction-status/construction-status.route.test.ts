import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";
import express from "express";
import httpStatus from "http-status";
import { globalErrorHandler } from "../../middleware/globalErrorHandler";
import { notFound } from "../../middleware/notFound";
import type { adminConstructionStatusService } from "./construction-status.admin.service";
import {
  createAdminConstructionStatusRouter,
  createConstructionStatusRouter,
} from "./construction-status.route";
import type { publicConstructionStatusService } from "./construction-status.service";

const statusId = "0fddec3f-59d0-4afc-b6be-4108fee4ffb8";
const propertyId = "d7a5c6ef-6e5e-4ae3-b696-3775f048e3d5";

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

describe("public construction status route", () => {
  let app: Awaited<ReturnType<typeof startApp>>;

  before(async () => {
    const service = {
      getAllPublicConstructionStatusesFromDB: async () => [],
      getPublicConstructionStatusBySlugFromDB: async (slug: string) => {
        if (slug === "missing") {
          const { AppError } = await import("../../utils/AppError");
          const http = (await import("http-status")).default;
          throw new AppError(http.NOT_FOUND, "Property not found");
        }

        return { property: { slug }, constructionStatus: null };
      },
    } as unknown as typeof publicConstructionStatusService;

    app = await startApp(createConstructionStatusRouter({ service }), "/api/construction-status");
  });

  after(async () => {
    await app.close();
  });

  it("returns the public overview list", async () => {
    const response = await fetch(app.url);
    const body = await response.json();

    assert.equal(response.status, httpStatus.OK);
    assert.equal(body.success, true);
    assert.deepEqual(body.data, []);
  });

  it("returns detail data or a 404", async () => {
    const ok = await fetch(`${app.url}/city-light-project`);
    const okBody = await ok.json();
    assert.equal(ok.status, httpStatus.OK);
    assert.equal(okBody.data.property.slug, "city-light-project");

    const missing = await fetch(`${app.url}/missing`);
    assert.equal(missing.status, httpStatus.NOT_FOUND);
  });
});

describe("admin construction status route", () => {
  let app: Awaited<ReturnType<typeof startApp>>;
  let createPayload: unknown;
  let updatePayload: unknown;

  before(async () => {
    const service = {
      getAllConstructionStatusesFromDB: async () => ({
        constructionStatuses: [],
        meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
      }),
      getConstructionStatusByIdFromDB: async (id: string) => ({ id }),
      getConstructionStatusOptionsFromDB: async () => ({
        stages: [],
        properties: [],
      }),
      createConstructionStatusInDB: async (payload: unknown) => {
        createPayload = payload;
        return { id: statusId };
      },
      updateConstructionStatusFromDB: async (_id: string, payload: unknown) => {
        updatePayload = payload;
        return { id: statusId };
      },
      deleteConstructionStatusFromDB: async (id: string) => ({ id }),
    } as unknown as typeof adminConstructionStatusService;

    app = await startApp(
      createAdminConstructionStatusRouter({
        service,
        authenticate: (_req, _res, next) => next(),
      }),
      "/api/admin/construction-status",
    );
  });

  after(async () => {
    await app.close();
  });

  it("serves options and list responses", async () => {
    const options = await fetch(`${app.url}/options`);
    assert.equal(options.status, httpStatus.OK);

    const list = await fetch(`${app.url}?page=1&limit=10`);
    const body = await list.json();
    assert.equal(list.status, httpStatus.OK);
    assert.deepEqual(body.meta, { page: 1, limit: 10, total: 0, totalPages: 0 });
  });

  it("validates and creates a construction status", async () => {
    const invalid = await fetch(app.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ propertyId, stages: [{ stageId: 1, progress: 150 }] }),
    });
    assert.equal(invalid.status, httpStatus.BAD_REQUEST);

    const response = await fetch(app.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        propertyId,
        phase: "ONGOING",
        isPublished: true,
        stages: [{ stageId: 1, progress: 100 }],
      }),
    });
    const body = await response.json();

    assert.equal(response.status, httpStatus.CREATED);
    assert.equal(body.data.id, statusId);
    assert.equal((createPayload as { phase: string }).phase, "ONGOING");
  });

  it("validates ids and update payloads", async () => {
    const invalidId = await fetch(`${app.url}/not-a-uuid`);
    assert.equal(invalidId.status, httpStatus.BAD_REQUEST);

    const emptyUpdate = await fetch(`${app.url}/${statusId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(emptyUpdate.status, httpStatus.BAD_REQUEST);

    const update = await fetch(`${app.url}/${statusId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: false }),
    });
    assert.equal(update.status, httpStatus.OK);
    assert.deepEqual(updatePayload, { isPublished: false });
  });

  it("deletes and reads a construction status by id", async () => {
    const detail = await fetch(`${app.url}/${statusId}`);
    assert.equal(detail.status, httpStatus.OK);

    const removed = await fetch(`${app.url}/${statusId}`, {
      method: "DELETE",
    });
    const body = await removed.json();
    assert.equal(removed.status, httpStatus.OK);
    assert.equal(body.data.id, statusId);
  });
});

describe("admin construction status authentication", () => {
  let app: Awaited<ReturnType<typeof startApp>>;

  before(async () => {
    app = await startApp(createAdminConstructionStatusRouter(), "/api/admin/construction-status");
  });

  after(async () => {
    await app.close();
  });

  it("rejects unauthenticated admin requests", async () => {
    const response = await fetch(app.url);
    const body = await response.json();

    assert.equal(response.status, httpStatus.UNAUTHORIZED);
    assert.equal(body.success, false);
  });
});
