import assert from "node:assert/strict";
import { describe, it } from "node:test";
import httpStatus from "http-status";
import { LandInquiryStatus } from "../../../prisma/generated/prisma/enums";
import { AppError } from "../../utils/AppError";
import type { LandInquiryRecord, LandInquiryRepository } from "./land-inquiry.interface";
import { createLandInquiryService } from "./land-inquiry.service";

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
  create: async () => ({ id: record.id }),
  findMany: async () => [record],
  count: async () => 1,
  findUnique: async () => record,
  updateStatus: async (_id, status) => ({ ...record, status }),
  ...overrides,
});

describe("land inquiry service", () => {
  it("persists a public inquiry with normalized optional fields", async () => {
    let created: unknown;
    const repository = createRepository({
      create: async (data) => {
        created = data;
        return { id: record.id };
      },
    });
    const service = createLandInquiryService(repository);

    const result = await service.create({
      fullName: "Land Owner",
      propertyCategory: "residential",
      phone: "01700000000",
    });

    assert.equal(result.id, record.id);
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

  it("paginates and filters the admin listing", async () => {
    let findManyArgs: unknown;
    let countStatus: unknown;
    const repository = createRepository({
      findMany: async (args) => {
        findManyArgs = args;
        return [record];
      },
      count: async (status) => {
        countStatus = status;
        return 11;
      },
    });
    const service = createLandInquiryService(repository);

    const result = await service.getAll({
      page: 2,
      limit: 5,
      status: LandInquiryStatus.CONTACTED,
    });

    assert.deepEqual(findManyArgs, {
      skip: 5,
      take: 5,
      status: LandInquiryStatus.CONTACTED,
    });
    assert.equal(countStatus, LandInquiryStatus.CONTACTED);
    assert.deepEqual(result.meta, {
      page: 2,
      limit: 5,
      total: 11,
      totalPages: 3,
    });
  });

  it("returns inquiry details", async () => {
    const service = createLandInquiryService(createRepository());

    assert.deepEqual(await service.getById(record.id), record);
  });

  it("returns 404 for a nonexistent inquiry detail", async () => {
    const service = createLandInquiryService(createRepository({ findUnique: async () => null }));

    await assert.rejects(
      () => service.getById("f6e0db1f-e5d1-4fef-a7b2-9ae7ec4e76ce"),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, httpStatus.NOT_FOUND);
        return true;
      },
    );
  });

  it("updates an inquiry status", async () => {
    let update: { id?: string; status?: LandInquiryStatus } = {};
    const repository = createRepository({
      updateStatus: async (id, status) => {
        update = { id, status };
        return { ...record, status };
      },
    });
    const service = createLandInquiryService(repository);

    const result = await service.updateStatus(record.id, {
      status: LandInquiryStatus.CLOSED,
    });

    assert.deepEqual(update, {
      id: record.id,
      status: LandInquiryStatus.CLOSED,
    });
    assert.equal(result.status, LandInquiryStatus.CLOSED);
  });

  it("returns 404 when updating a nonexistent inquiry", async () => {
    const service = createLandInquiryService(createRepository({ findUnique: async () => null }));

    await assert.rejects(
      () =>
        service.updateStatus(record.id, {
          status: LandInquiryStatus.CLOSED,
        }),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, httpStatus.NOT_FOUND);
        return true;
      },
    );
  });
});
