import type { Prisma } from "../../../prisma/generated/prisma/client";
import { propertyInclude } from "../property/property.include";

export const constructionStatusStageSelect = {
  stageId: true,
  progress: true,
} satisfies Prisma.ConstructionStatusStageSelect;

export const constructionStatusStageOrderBy = {
  stageId: "asc",
} as const;

/** Property relation needed by the public construction-status pages. */
export const publicConstructionPropertyInclude = {
  ...propertyInclude,
  constructionStatus: {
    select: {
      id: true,
      phase: true,
      summary: true,
      isPublished: true,
      updatedAt: true,
      stages: {
        select: constructionStatusStageSelect,
        orderBy: constructionStatusStageOrderBy,
      },
    },
  },
} satisfies Prisma.PropertyInclude;

/** Relation shape returned by admin construction-status queries. */
export const adminConstructionStatusInclude = {
  property: {
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      type: true,
      images: true,
      address: true,
      completionDate: true,
      totalFloors: true,
      totalUnits: true,
      category: { select: { name: true } },
      location: { select: { name: true, area: true, city: true } },
    },
  },
  stages: {
    select: constructionStatusStageSelect,
    orderBy: constructionStatusStageOrderBy,
  },
} satisfies Prisma.ConstructionStatusInclude;
