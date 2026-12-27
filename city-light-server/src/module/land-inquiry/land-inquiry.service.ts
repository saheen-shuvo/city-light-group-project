import httpStatus from "http-status";
import { LandInquiryStatus } from "../../../prisma/generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { parsePagination } from "../../utils/pagination";
import type {
  LandInquiryRepository,
  LandInquiryService,
  TAdminLandInquiryQuery,
  TUpdateLandInquiryStatusPayload,
} from "./land-inquiry.interface";

const prismaLandInquiryRepository: LandInquiryRepository = {
  create: async (data) =>
    prisma.landInquiry.create({
      data,
      select: { id: true },
    }),
  findMany: async ({ skip, take, status }) =>
    prisma.landInquiry.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: "desc" },
      skip,
      take,
    }),
  count: async (status) =>
    prisma.landInquiry.count({
      where: status ? { status } : undefined,
    }),
  findUnique: async (id) =>
    prisma.landInquiry.findUnique({
      where: { id },
    }),
  updateStatus: async (id, status) =>
    prisma.landInquiry.update({
      where: { id },
      data: { status },
    }),
};

const isLandInquiryStatus = (value: string | undefined): value is LandInquiryStatus =>
  value !== undefined && Object.values(LandInquiryStatus).includes(value as LandInquiryStatus);

export const createLandInquiryService = (
  repository: LandInquiryRepository,
): LandInquiryService => ({
  create: async (payload) =>
    repository.create({
      fullName: payload.fullName,
      propertyCategory: payload.propertyCategory,
      landAddress: payload.landAddress ?? null,
      location: payload.location ?? null,
      phone: payload.phone,
      landSizeKatha: payload.landSizeKatha ?? null,
      email: payload.email ?? null,
    }),

  getAll: async (query: TAdminLandInquiryQuery = {}) => {
    const { page, limit, skip } = parsePagination(query.page, query.limit);
    const status = isLandInquiryStatus(query.status) ? query.status : undefined;

    const [inquiries, total] = await Promise.all([
      repository.findMany({ skip, take: limit, status }),
      repository.count(status),
    ]);

    return {
      inquiries,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  getById: async (id) => {
    const inquiry = await repository.findUnique(id);

    if (!inquiry) {
      throw new AppError(httpStatus.NOT_FOUND, "Land inquiry not found");
    }

    return inquiry;
  },

  updateStatus: async (id, payload: TUpdateLandInquiryStatusPayload) => {
    const inquiry = await repository.findUnique(id);

    if (!inquiry) {
      throw new AppError(httpStatus.NOT_FOUND, "Land inquiry not found");
    }

    return repository.updateStatus(id, payload.status);
  },
});

export const landInquiryService = createLandInquiryService(prismaLandInquiryRepository);
