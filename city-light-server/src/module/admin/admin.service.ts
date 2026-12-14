import type { Prisma } from "../../../prisma/generated/prisma/client";
import { PropertyStatus, PropertyType } from "../../../prisma/generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { parsePagination } from "../../utils/pagination";
import httpStatus from "http-status";
import type { TAdminPropertyQuery } from "./admin.interface";
import type { TCreatePropertyPayload, TUpdatePropertyPayload } from "./admin.validation";

const propertyInclude = {
  category: {
    select: { id: true, name: true, slug: true },
  },
  location: {
    select: { id: true, name: true, slug: true, city: true, area: true },
  },
} satisfies Prisma.PropertyInclude;

const toBoolean = (value?: string | boolean) => {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return undefined;
};

const ensureRelationsExist = async (categoryId?: string | null, locationId?: string | null) => {
  if (categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true },
    });

    if (!category) {
      throw new AppError(httpStatus.BAD_REQUEST, "Category not found");
    }
  }

  if (locationId) {
    const location = await prisma.location.findUnique({
      where: { id: locationId },
      select: { id: true },
    });

    if (!location) {
      throw new AppError(httpStatus.BAD_REQUEST, "Location not found");
    }
  }
};

const getAllPropertiesFromDB = async (query: TAdminPropertyQuery = {}) => {
  const { page, limit, skip } = parsePagination(query.page, query.limit);
  const term = query.search?.trim();

  const type = Object.values(PropertyType).includes(query.type as PropertyType)
    ? (query.type as PropertyType)
    : undefined;

  const status = Object.values(PropertyStatus).includes(query.status as PropertyStatus)
    ? (query.status as PropertyStatus)
    : undefined;

  const isFeatured = toBoolean(query.isFeatured);
  const isPublished = toBoolean(query.isPublished);

  const where: Prisma.PropertyWhereInput = {
    ...(type && { type }),
    ...(status && { status }),
    ...(query.categoryId && { categoryId: query.categoryId }),
    ...(query.locationId && { locationId: query.locationId }),
    ...(isFeatured !== undefined && { isFeatured }),
    ...(isPublished !== undefined && { isPublished }),
    ...(term && {
      OR: [
        { title: { contains: term, mode: "insensitive" as const } },
        { slug: { contains: term, mode: "insensitive" as const } },
        { description: { contains: term, mode: "insensitive" as const } },
        { address: { contains: term, mode: "insensitive" as const } },
      ],
    }),
  };

  const [properties, total] = await Promise.all([
    prisma.property.findMany({
      where,
      include: propertyInclude,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.property.count({ where }),
  ]);

  return {
    properties,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getPropertyByIdFromDB = async (id: string) => {
  const property = await prisma.property.findUnique({
    where: { id },
    include: propertyInclude,
  });

  if (!property) {
    throw new AppError(httpStatus.NOT_FOUND, "Property not found");
  }

  return property;
};

const createPropertyIntoDB = async (payload: TCreatePropertyPayload) => {
  await ensureRelationsExist(payload.categoryId, payload.locationId);

  return prisma.property.create({
    data: payload,
    include: propertyInclude,
  });
};

const updatePropertyFromDB = async (id: string, payload: TUpdatePropertyPayload) => {
  const exists = await prisma.property.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!exists) {
    throw new AppError(httpStatus.NOT_FOUND, "Property not found");
  }

  await ensureRelationsExist(payload.categoryId, payload.locationId);

  return prisma.property.update({
    where: { id },
    data: payload,
    include: propertyInclude,
  });
};

const deletePropertyFromDB = async (id: string) => {
  const exists = await prisma.property.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!exists) {
    throw new AppError(httpStatus.NOT_FOUND, "Property not found");
  }

  return prisma.property.delete({
    where: { id },
    include: propertyInclude,
  });
};

export const adminService = {
  getAllPropertiesFromDB,
  getPropertyByIdFromDB,
  createPropertyIntoDB,
  updatePropertyFromDB,
  deletePropertyFromDB,
};
