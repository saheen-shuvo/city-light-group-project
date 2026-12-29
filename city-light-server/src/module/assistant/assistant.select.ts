import type { Prisma } from "../../../prisma/generated/prisma/client";

/**
 * Every query the assistant runs selects from these objects only, so a
 * non-public column can never reach the answer layer by accident:
 *
 *  - Property: no `id`, no `isPublished` (it is only ever used in `where`),
 *    and `category`/`location`/`amenities` are flattened to display columns.
 *  - Person: no `id`, no `displayOrder`, no `isPublic`, no timestamps, and no
 *    personal data (employee id, email, phone, social links, photo or
 *    signature). Visitors are directed to the company contact details instead.
 *  - CompanyProfile: no `id`, no `slug`, no `isPublic`, no timestamps.
 *
 * `Admin` and `User` are never queried by the assistant at all.
 */
export const assistantLocationSelect = {
  slug: true,
  name: true,
  city: true,
  area: true,
} satisfies Prisma.LocationSelect;

export const publicPropertySelect = {
  title: true,
  slug: true,
  description: true,
  type: true,
  status: true,

  price: true,
  area: true,
  bedrooms: true,
  bathrooms: true,
  address: true,

  designConsultant: true,
  completionDate: true,

  landArea: true,
  landAreaUnit: true,
  buildingCount: true,
  totalFloors: true,
  buildingStructure: true,
  basementArea: true,

  parkingCount: true,
  liftCount: true,
  staircaseCount: true,

  unitsPerFloor: true,
  totalUnits: true,

  images: true,
  isFeatured: true,

  category: {
    select: { name: true, slug: true },
  },
  location: {
    select: { name: true, slug: true, city: true, area: true },
  },
  amenities: {
    select: { amenity: { select: { name: true } } },
    orderBy: { amenity: { name: "asc" } },
  },
} satisfies Prisma.PropertySelect;

export const publicPersonSelect = {
  kind: true,
  slug: true,
  name: true,
  position: true,
  department: true,
  bio: true,
  speech: true,
} satisfies Prisma.PersonSelect;

export const publicCompanySelect = {
  name: true,
  legalName: true,
  motto: true,
  vision: true,
  establishedYear: true,
  about: true,
  address: true,
  email: true,
  phones: true,
  mapUrl: true,
  instagramUrl: true,
  linkedinUrl: true,
} satisfies Prisma.CompanyProfileSelect;
