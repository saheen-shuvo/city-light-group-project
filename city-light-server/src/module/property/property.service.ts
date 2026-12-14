import httpStatus from "http-status";
import type { Prisma } from "../../../prisma/generated/prisma/client";
import { PropertyStatus, PropertyType } from "../../../prisma/generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { parsePagination } from "../../utils/pagination";
import type { TPropertyQuery } from "./property.interface";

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

const toNumber = (value?: string | number) => {
  if (value === undefined || value === "") {
    return undefined;
  }

  const parsed = typeof value === "number" ? value : Number(value);

  return Number.isFinite(parsed) ? parsed : undefined;
};

const getAllPropertiesFromDB = async (query: TPropertyQuery = {}) => {
  const { page, limit, skip } = parsePagination(query.page, query.limit);
  const term = query.search?.trim();

  const type = Object.values(PropertyType).includes(query.type as PropertyType)
    ? (query.type as PropertyType)
    : undefined;

  const status = Object.values(PropertyStatus).includes(query.status as PropertyStatus)
    ? (query.status as PropertyStatus)
    : undefined;

  const isFeatured = toBoolean(query.isFeatured);
  const minPrice = toNumber(query.minPrice);
  const maxPrice = toNumber(query.maxPrice);

  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw new AppError(httpStatus.BAD_REQUEST, "minPrice cannot be greater than maxPrice");
  }

  const where: Prisma.PropertyWhereInput = {
    // Public visitors can only ever see published properties.
    isPublished: true,
    ...(type && { type }),
    ...(status && { status }),
    ...(query.categoryId && { categoryId: query.categoryId }),
    ...(query.categorySlug && { category: { slug: query.categorySlug } }),
    ...(query.locationId && { locationId: query.locationId }),
    ...(query.locationSlug && { location: { slug: query.locationSlug } }),
    ...(isFeatured !== undefined && { isFeatured }),
    ...((minPrice !== undefined || maxPrice !== undefined) && {
      price: {
        ...(minPrice !== undefined && { gte: minPrice }),
        ...(maxPrice !== undefined && { lte: maxPrice }),
      },
    }),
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

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

const getPropertyBySlugFromDB = async (slug: string) => {
  const legacyProperty = isUuid(slug)
    ? await prisma.property.findUnique({
        where: { id: slug.toLowerCase() },
        include: propertyInclude,
      })
    : null;
  const property =
    legacyProperty ??
    (await prisma.property.findUnique({
      where: { slug },
      include: propertyInclude,
    }));

  if (!property?.isPublished) {
    throw new AppError(httpStatus.NOT_FOUND, "Property not found");
  }

  return property;
};

export const propertyService = {
  getAllPropertiesFromDB,
  getPropertyBySlugFromDB,
};
