import httpStatus from "http-status";
import type { Prisma } from "../../../prisma/generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { buildStageViews, summarizeStages } from "./construction-status.helpers";
import { publicConstructionPropertyInclude } from "./construction-status.include";
import type {
  TConstructionStatusBase,
  TPublicConstructionStatusDetail,
} from "./construction-status.interface";

type PublicPropertyRow = Prisma.PropertyGetPayload<{
  include: typeof publicConstructionPropertyInclude;
}>;

type PublicStatusRow = NonNullable<PublicPropertyRow["constructionStatus"]>;

const toPublishedStatusBase = (status: PublicStatusRow): TConstructionStatusBase => {
  const stages = buildStageViews(status.stages);

  return {
    id: status.id,
    phase: status.phase,
    summary: status.summary,
    updatedAt: status.updatedAt,
    ...summarizeStages(stages),
  };
};

const toPublishedStatusDetail = (status: PublicStatusRow): TPublicConstructionStatusDetail => {
  const stages = buildStageViews(status.stages);

  return {
    id: status.id,
    phase: status.phase,
    summary: status.summary,
    updatedAt: status.updatedAt,
    ...summarizeStages(stages),
    stages,
  };
};

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

/**
 * Public construction-status overview: every published property, enriched
 * with its published construction status when one exists.
 */
const getAllPublicConstructionStatusesFromDB = async () => {
  const rows = await prisma.property.findMany({
    where: { isPublished: true },
    include: publicConstructionPropertyInclude,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  });

  return rows.map(({ constructionStatus, ...property }) => ({
    property,
    constructionStatus:
      constructionStatus?.isPublished === true ? toPublishedStatusBase(constructionStatus) : null,
  }));
};

/**
 * Public detail for a single published property. Accepts a slug (current) or
 * a UUID (legacy links).
 */
const getPublicConstructionStatusBySlugFromDB = async (slug: string) => {
  const normalizedSlug = slug.trim();

  if (!normalizedSlug) {
    throw new AppError(httpStatus.BAD_REQUEST, "Property slug is required");
  }

  const legacyRow = isUuid(normalizedSlug)
    ? await prisma.property.findUnique({
        where: { id: normalizedSlug.toLowerCase() },
        include: publicConstructionPropertyInclude,
      })
    : null;

  const row =
    legacyRow ??
    (await prisma.property.findUnique({
      where: { slug: normalizedSlug },
      include: publicConstructionPropertyInclude,
    }));

  if (!row?.isPublished) {
    throw new AppError(httpStatus.NOT_FOUND, "Property not found");
  }

  const { constructionStatus, ...property } = row;

  return {
    property,
    constructionStatus:
      constructionStatus?.isPublished === true ? toPublishedStatusDetail(constructionStatus) : null,
  };
};

export const publicConstructionStatusService = {
  getAllPublicConstructionStatusesFromDB,
  getPublicConstructionStatusBySlugFromDB,
};
