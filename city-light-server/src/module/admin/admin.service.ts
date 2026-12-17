import { Prisma } from "../../../prisma/generated/prisma/client";
import { PropertyStatus, PropertyType } from "../../../prisma/generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { parsePagination } from "../../utils/pagination";
import { buildPropertySlug } from "../../utils/slug";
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
      select: { id: true, name: true, area: true, city: true },
    });

    if (!location) {
      throw new AppError(httpStatus.BAD_REQUEST, "Location not found");
    }

    return location;
  }

  return null;
};

const MAX_SLUG_ATTEMPTS = 100;

const isSlugUniqueConflict = (error: unknown) => {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") {
    return false;
  }

  const target = error.meta?.target;

  if (!target) {
    // `slug` is the only unique field on Property besides the generated id.
    return true;
  }

  return Array.isArray(target) ? target.includes("slug") : String(target).includes("slug");
};

const getTakenSlugs = async (baseSlug: string) => {
  const properties = await prisma.property.findMany({
    where: { slug: { startsWith: baseSlug } },
    select: { slug: true },
  });

  return new Set(properties.map((property) => property.slug));
};

const getNextSlug = (baseSlug: string, takenSlugs: Set<string>) => {
  let candidate = baseSlug;
  let suffix = 2;

  while (takenSlugs.has(candidate)) {
    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return candidate;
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

const getPropertyBySlugFromDB = async (slug: string) => {
  const property = await prisma.property.findUnique({
    where: { slug },
    include: propertyInclude,
  });

  if (!property) {
    throw new AppError(httpStatus.NOT_FOUND, "Property not found");
  }

  return property;
};

const createPropertyIntoDB = async (payload: TCreatePropertyPayload) => {
  const location = await ensureRelationsExist(payload.categoryId, payload.locationId);

  if (!location) {
    throw new AppError(httpStatus.BAD_REQUEST, "Location not found");
  }

  // The slug comes from the stored location data, never from frontend-supplied names.
  const baseSlug = buildPropertySlug({
    title: payload.title,
    area: location.area,
    locationName: location.name,
    city: location.city,
  });

  const takenSlugs = await getTakenSlugs(baseSlug);

  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt += 1) {
    const slug = getNextSlug(baseSlug, takenSlugs);

    try {
      return await prisma.property.create({
        data: { ...payload, slug },
        include: propertyInclude,
      });
    } catch (error) {
      // Another request may have claimed this slug between the lookup and the insert.
      if (!isSlugUniqueConflict(error)) {
        throw error;
      }

      takenSlugs.add(slug);
    }
  }

  throw new AppError(httpStatus.CONFLICT, "Could not generate a unique slug for this property");
};

const updatePropertyFromDB = async (slug: string, payload: TUpdatePropertyPayload) => {
  const exists = await prisma.property.findUnique({
    where: { slug },
    select: { slug: true },
  });

  if (!exists) {
    throw new AppError(httpStatus.NOT_FOUND, "Property not found");
  }

  await ensureRelationsExist(payload.categoryId, payload.locationId);

  return prisma.property.update({
    where: { slug },
    data: payload,
    include: propertyInclude,
  });
};

const deletePropertyFromDB = async (slug: string) => {
  const exists = await prisma.property.findUnique({
    where: { slug },
    select: { slug: true },
  });

  if (!exists) {
    throw new AppError(httpStatus.NOT_FOUND, "Property not found");
  }

  return prisma.property.delete({
    where: { slug },
    include: propertyInclude,
  });
};

const getAllCategoriesFromDB = async () => {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });
};

const getAllLocationsFromDB = async () => {
  return prisma.location.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, city: true, area: true },
  });
};

export const adminService = {
  getAllPropertiesFromDB,
  getPropertyBySlugFromDB,
  createPropertyIntoDB,
  updatePropertyFromDB,
  deletePropertyFromDB,
  getAllCategoriesFromDB,
  getAllLocationsFromDB,
};
