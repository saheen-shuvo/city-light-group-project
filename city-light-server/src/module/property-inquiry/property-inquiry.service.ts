import httpStatus from "http-status";
import type { Prisma } from "../../../prisma/generated/prisma/client";
import { InquiryType } from "../../../prisma/generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { parsePagination } from "../../utils/pagination";
import type {
  PropertyInquiryRepository,
  PropertyInquiryService,
  TPropertyInquiryFilter,
} from "./property-inquiry.interface";

const inquiryInclude = {
  property: { select: { title: true, slug: true } },
} satisfies Prisma.PropertyInquiryInclude;

const toWhere = ({ status, type }: TPropertyInquiryFilter): Prisma.PropertyInquiryWhereInput => ({
  ...(status && { status }),
  ...(type && { type }),
});

const prismaPropertyInquiryRepository: PropertyInquiryRepository = {
  isPropertyPublished: async (propertyId) => {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      select: { isPublished: true },
    });

    return property?.isPublished === true;
  },
  create: async (data) => prisma.propertyInquiry.create({ data, select: { id: true } }),
  findMany: async ({ skip, take, filter }) =>
    prisma.propertyInquiry.findMany({
      where: toWhere(filter),
      include: inquiryInclude,
      orderBy: { createdAt: "desc" },
      skip,
      take,
    }),
  count: async (filter) => prisma.propertyInquiry.count({ where: toWhere(filter) }),
  findUnique: async (id) =>
    prisma.propertyInquiry.findUnique({ where: { id }, include: inquiryInclude }),
  updateStatus: async (id, status) =>
    prisma.propertyInquiry.update({ where: { id }, data: { status }, include: inquiryInclude }),
};

export const createPropertyInquiryService = (
  repository: PropertyInquiryRepository,
): PropertyInquiryService => {
  const getById: PropertyInquiryService["getById"] = async (id) => {
    const inquiry = await repository.findUnique(id);

    if (!inquiry) {
      throw new AppError(httpStatus.NOT_FOUND, "Property inquiry not found");
    }

    return inquiry;
  };

  return {
    create: async (payload) => {
      // Drafts answer like missing properties, so their ids are not confirmed.
      if (!(await repository.isPropertyPublished(payload.propertyId))) {
        throw new AppError(httpStatus.NOT_FOUND, "Property not found");
      }

      return repository.create({
        type: payload.type,
        propertyId: payload.propertyId,
        fullName: payload.fullName,
        email: payload.email,
        phone: payload.phone,
        message: payload.message ?? null,
        preferredDate:
          payload.type === InquiryType.VISIT && payload.preferredDate
            ? new Date(payload.preferredDate)
            : null,
      });
    },

    getAll: async (query = {}) => {
      const { page, limit, skip } = parsePagination(query.page, query.limit);
      const filter = { status: query.status, type: query.type };
      const [inquiries, total] = await Promise.all([
        repository.findMany({ skip, take: limit, filter }),
        repository.count(filter),
      ]);

      return {
        inquiries,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      };
    },

    getById,

    updateStatus: async (id, payload) => {
      await getById(id);

      return repository.updateStatus(id, payload.status);
    },
  };
};

export const propertyInquiryService = createPropertyInquiryService(prismaPropertyInquiryRepository);
