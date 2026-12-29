import httpStatus from "http-status";
import { Prisma } from "../../../prisma/generated/prisma/client";
import { PropertyStatus, PropertyType } from "../../../prisma/generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { parsePagination } from "../../utils/pagination";
import { buildLocationSlug, buildPropertySlug } from "../../utils/slug";
import {
  buildPropertySearchWhere,
  propertyInclude,
} from "../property/property.include";
import type { TAdminPropertyQuery, TAdminReviewQuery } from "./admin.interface";
import type {
  TCreateLocationPayload,
  TCreatePropertyPayload,
  TCreateReviewPayload,
  TUpdatePropertyPayload,
} from "./admin.validation";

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

const normalizeAmenityIds = (amenityIds?: string[]) =>
  amenityIds ? [...new Set(amenityIds)] : undefined;

const ensureAmenitiesExist = async (amenityIds: string[]) => {
  if (amenityIds.length === 0) {
    return;
  }

  const amenities = await prisma.amenity.findMany({
    where: { id: { in: amenityIds } },
    select: { id: true },
  });

  if (amenities.length !== amenityIds.length) {
    const foundIds = new Set(amenities.map((amenity) => amenity.id));
    const missingIds = amenityIds.filter((amenityId) => !foundIds.has(amenityId));

    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Amenity not found: ${missingIds.join(", ")}`,
    );
  }
};

const parseDate = (value: string | null | undefined, label: string) => {
  if (value === undefined) {
    return undefined;
  }

  if (value === null) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new AppError(httpStatus.BAD_REQUEST, `${label} must be a valid date`);
  }

  return date;
};

const preparePropertyData = (
  payload: TCreatePropertyPayload | TUpdatePropertyPayload,
) => {
  const {
    amenityIds: _amenityIds,
    launchDate,
    completionDate,
    ...scalarFields
  } = payload;

  return {
    ...scalarFields,
    ...(launchDate !== undefined ? { launchDate: parseDate(launchDate, "Launch date") } : {}),
    ...(completionDate !== undefined
      ? { completionDate: parseDate(completionDate, "Completion date") }
      : {}),
  };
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
    ...(term ? buildPropertySearchWhere(term) : {}),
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

  const amenityIds = normalizeAmenityIds(payload.amenityIds) ?? [];
  await ensureAmenitiesExist(amenityIds);

  // The slug comes from the stored location data, never from frontend-supplied names.
  const baseSlug = buildPropertySlug({
    title: payload.title,
    area: location.area,
    locationName: location.name,
    city: location.city,
  });

  const takenSlugs = await getTakenSlugs(baseSlug);
  const propertyData = preparePropertyData(payload);

  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt += 1) {
    const slug = getNextSlug(baseSlug, takenSlugs);

    try {
      return await prisma.$transaction(async (tx) => {
        const created = await tx.property.create({
          data: {
            ...(propertyData as Prisma.PropertyUncheckedCreateInput),
            slug,
          },
        });

        if (amenityIds.length > 0) {
          await tx.propertyAmenity.createMany({
            data: amenityIds.map((amenityId) => ({
              propertyId: created.id,
              amenityId,
            })),
            skipDuplicates: true,
          });
        }

        return tx.property.findUniqueOrThrow({
          where: { id: created.id },
          include: propertyInclude,
        });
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
    select: { id: true, slug: true },
  });

  if (!exists) {
    throw new AppError(httpStatus.NOT_FOUND, "Property not found");
  }

  await ensureRelationsExist(payload.categoryId, payload.locationId);

  const amenityIds = normalizeAmenityIds(payload.amenityIds);

  if (amenityIds) {
    await ensureAmenitiesExist(amenityIds);
  }

  const propertyData = preparePropertyData(payload);

  return prisma.$transaction(async (tx) => {
    await tx.property.update({
      where: { id: exists.id },
      data: propertyData as Prisma.PropertyUncheckedUpdateInput,
    });

    if (amenityIds !== undefined) {
      if (amenityIds.length === 0) {
        await tx.propertyAmenity.deleteMany({
          where: { propertyId: exists.id },
        });
      } else {
        await tx.propertyAmenity.deleteMany({
          where: {
            propertyId: exists.id,
            amenityId: { notIn: amenityIds },
          },
        });
        await tx.propertyAmenity.createMany({
          data: amenityIds.map((amenityId) => ({
            propertyId: exists.id,
            amenityId,
          })),
          skipDuplicates: true,
        });
      }
    }

    return tx.property.findUniqueOrThrow({
      where: { id: exists.id },
      include: propertyInclude,
    });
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

/** A blank value matches anything, so "Pallabi" and "Pallabi, Dhaka" are the same place. */
const isSamePlacePart = (a?: string | null, b?: string | null) =>
  !a || !b || a.trim().toLowerCase() === b.trim().toLowerCase();

const createLocationIntoDB = async (payload: TCreateLocationPayload) => {
  const { name, area = null, city = null } = payload;
  const baseSlug = buildLocationSlug(name);

  const [sameName, sameSlug] = await Promise.all([
    prisma.location.findMany({
      where: { name: { equals: name, mode: "insensitive" } },
      select: { area: true, city: true },
    }),
    prisma.location.findMany({
      where: { slug: { startsWith: baseSlug } },
      select: { slug: true },
    }),
  ]);

  if (
    sameName.some(
      (location) =>
        isSamePlacePart(location.area, area) && isSamePlacePart(location.city, city),
    )
  ) {
    throw new AppError(httpStatus.CONFLICT, "This location is already in the list");
  }

  return prisma.location.create({
    data: {
      name,
      area,
      city,
      slug: getNextSlug(baseSlug, new Set(sameSlug.map((location) => location.slug))),
    },
    select: { id: true, name: true, slug: true, city: true, area: true },
  });
};

const getAllAmenitiesFromDB = async () => {
  return prisma.amenity.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });
};

const getAllReviewsFromDB = async (query: TAdminReviewQuery = {}) => {
  const { page, limit, skip } = parsePagination(query.page, query.limit);

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.review.count(),
  ]);

  return {
    reviews,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const createReviewIntoDB = async (payload: TCreateReviewPayload) => {
  return prisma.review.create({
    data: {
      imageUrl: payload.imageUrl,
    },
  });
};

const deleteReviewFromDB = async (id: string) => {
  const review = await prisma.review.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!review) {
    throw new AppError(httpStatus.NOT_FOUND, "Review not found");
  }

  return prisma.review.delete({
    where: { id: review.id },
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
  createLocationIntoDB,
  getAllAmenitiesFromDB,
  getAllReviewsFromDB,
  createReviewIntoDB,
  deleteReviewFromDB,
};
