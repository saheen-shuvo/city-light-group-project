import type { Prisma } from "../../../prisma/generated/prisma/client";

/**
 * Shared relation selection for public and admin property queries so both
 * API surfaces expose the same category, location, and amenity shape.
 */
export const propertyInclude = {
  category: {
    select: { id: true, name: true, slug: true },
  },
  location: {
    select: { id: true, name: true, slug: true, city: true, area: true },
  },
  amenities: {
    select: {
      id: true,
      propertyId: true,
      amenityId: true,
      amenity: {
        select: { id: true, name: true, slug: true },
      },
    },
    orderBy: { amenity: { name: "asc" } },
  },
} satisfies Prisma.PropertyInclude;

/** Case-insensitive text search across every human-readable address field. */
export const buildPropertySearchWhere = (term: string): Prisma.PropertyWhereInput => ({
  OR: [
    { title: { contains: term, mode: "insensitive" } },
    { slug: { contains: term, mode: "insensitive" } },
    { description: { contains: term, mode: "insensitive" } },
    { address: { contains: term, mode: "insensitive" } },
    { projectAddress: { contains: term, mode: "insensitive" } },
    { landFullLocation: { contains: term, mode: "insensitive" } },
    { designConsultant: { contains: term, mode: "insensitive" } },
    { buildingStructure: { contains: term, mode: "insensitive" } },
  ],
});
