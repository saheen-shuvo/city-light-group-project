import httpStatus from "http-status";
import { Prisma } from "../../../prisma/generated/prisma/client";
import { ConstructionPhase } from "../../../prisma/generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { parsePagination } from "../../utils/pagination";
import { CONSTRUCTION_STAGES } from "./construction-status.constants";
import {
  buildStageViews,
  normalizeStageProgress,
  summarizeStages,
} from "./construction-status.helpers";
import { adminConstructionStatusInclude } from "./construction-status.include";
import type {
  TAdminConstructionStatusDetail,
  TAdminConstructionStatusListItem,
  TAdminConstructionStatusOptions,
  TAdminConstructionStatusProperty,
  TAdminConstructionStatusQuery,
} from "./construction-status.interface";
import type {
  TCreateConstructionStatusPayload,
  TUpdateConstructionStatusPayload,
} from "./construction-status.validation";

type AdminStatusRow = Prisma.ConstructionStatusGetPayload<{
  include: typeof adminConstructionStatusInclude;
}>;

const toPropertySummary = (
  property: AdminStatusRow["property"],
): TAdminConstructionStatusProperty => ({
  id: property.id,
  title: property.title,
  slug: property.slug,
  status: property.status,
  type: property.type,
  coverImage: property.images[0] ?? null,
  address: property.address,
  location: property.location,
  category: property.category,
  completionDate: property.completionDate,
  totalFloors: property.totalFloors,
  totalUnits: property.totalUnits,
});

const toDetail = (row: AdminStatusRow): TAdminConstructionStatusDetail => {
  const stages = buildStageViews(row.stages);
  const summary = summarizeStages(stages);

  return {
    id: row.id,
    propertyId: row.propertyId,
    phase: row.phase,
    summary: row.summary,
    isPublished: row.isPublished,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    ...summary,
    property: toPropertySummary(row.property),
    stages,
  };
};

const toListItem = (row: AdminStatusRow): TAdminConstructionStatusListItem => {
  const { stages: _stages, ...listItem } = toDetail(row);

  return listItem;
};

const parseBooleanFilter = (value?: string | boolean) => {
  if (value === true || value === "true") {
    return true;
  }

  if (value === false || value === "false") {
    return false;
  }

  return undefined;
};

const parsePhaseFilter = (value?: string) =>
  value && Object.values(ConstructionPhase).includes(value as ConstructionPhase)
    ? (value as ConstructionPhase)
    : undefined;

const buildSearchWhere = (term: string): Prisma.ConstructionStatusWhereInput => ({
  property: {
    OR: [
      { title: { contains: term, mode: "insensitive" } },
      { slug: { contains: term, mode: "insensitive" } },
      { address: { contains: term, mode: "insensitive" } },
      { location: { name: { contains: term, mode: "insensitive" } } },
      { location: { area: { contains: term, mode: "insensitive" } } },
      { location: { city: { contains: term, mode: "insensitive" } } },
    ],
  },
});

const findConstructionStatusDetail = async (id: string) => {
  const row = await prisma.constructionStatus.findUnique({
    where: { id },
    include: adminConstructionStatusInclude,
  });

  if (!row) {
    throw new AppError(httpStatus.NOT_FOUND, "Construction status not found");
  }

  return row;
};

const getAllConstructionStatusesFromDB = async (query: TAdminConstructionStatusQuery = {}) => {
  const { page, limit, skip } = parsePagination(query.page, query.limit);
  const term = query.search?.trim();
  const phase = parsePhaseFilter(query.phase);
  const isPublished = parseBooleanFilter(query.isPublished);

  const where: Prisma.ConstructionStatusWhereInput = {
    ...(phase && { phase }),
    ...(isPublished !== undefined && { isPublished }),
    ...(term ? buildSearchWhere(term) : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.constructionStatus.findMany({
      where,
      include: adminConstructionStatusInclude,
      orderBy: { updatedAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.constructionStatus.count({ where }),
  ]);

  return {
    constructionStatuses: rows.map(toListItem),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getConstructionStatusByIdFromDB = async (id: string) => {
  const row = await findConstructionStatusDetail(id);

  return toDetail(row);
};

const formatOptionLocationLabel = (location: {
  name: string;
  area: string | null;
  city: string | null;
}) => {
  const parts = [location.name, location.area, location.city]
    .flatMap((part) => (part ?? "").split(","))
    .map((part) => part.trim())
    .filter(Boolean);
  const seen = new Set<string>();

  return parts
    .filter((part) => {
      const key = part.toLowerCase();

      if (seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    })
    .join(", ");
};

const getConstructionStatusOptionsFromDB = async (): Promise<TAdminConstructionStatusOptions> => {
  const properties = await prisma.property.findMany({
    orderBy: { title: "asc" },
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      images: true,
      location: { select: { name: true, area: true, city: true } },
      constructionStatus: { select: { id: true } },
    },
  });

  return {
    stages: CONSTRUCTION_STAGES.map(({ id, name }) => ({
      id,
      name: { ...name },
    })),
    properties: properties.map((property) => ({
      id: property.id,
      title: property.title,
      slug: property.slug,
      status: property.status,
      coverImage: property.images[0] ?? null,
      locationLabel: formatOptionLocationLabel(property.location),
      constructionStatusId: property.constructionStatus?.id ?? null,
    })),
  };
};

const createConstructionStatusInDB = async (payload: TCreateConstructionStatusPayload) => {
  const property = await prisma.property.findUnique({
    where: { id: payload.propertyId },
    select: { id: true },
  });

  if (!property) {
    throw new AppError(httpStatus.BAD_REQUEST, "Property not found");
  }

  const existing = await prisma.constructionStatus.findUnique({
    where: { propertyId: payload.propertyId },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(httpStatus.CONFLICT, "Construction status already exists for this property");
  }

  const stageRows = normalizeStageProgress(payload.stages);

  try {
    const created = await prisma.constructionStatus.create({
      data: {
        propertyId: payload.propertyId,
        phase: payload.phase,
        summary: payload.summary ?? null,
        isPublished: payload.isPublished ?? true,
        ...(stageRows.length > 0 && {
          stages: {
            create: stageRows.map((stage) => ({
              stageId: stage.stageId,
              progress: stage.progress,
            })),
          },
        }),
      },
      include: adminConstructionStatusInclude,
    });

    return toDetail(created);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AppError(
        httpStatus.CONFLICT,
        "Construction status already exists for this property",
      );
    }

    throw error;
  }
};

const updateConstructionStatusFromDB = async (
  id: string,
  payload: TUpdateConstructionStatusPayload,
) => {
  const existing = await prisma.constructionStatus.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, "Construction status not found");
  }

  const stageRows =
    payload.stages !== undefined ? normalizeStageProgress(payload.stages) : undefined;

  const updated = await prisma.$transaction(async (tx) => {
    await tx.constructionStatus.update({
      where: { id },
      data: {
        ...(payload.phase !== undefined && { phase: payload.phase }),
        ...(payload.summary !== undefined && { summary: payload.summary }),
        ...(payload.isPublished !== undefined && {
          isPublished: payload.isPublished,
        }),
      },
    });

    if (stageRows !== undefined) {
      await tx.constructionStatusStage.deleteMany({
        where: { constructionStatusId: id },
      });

      if (stageRows.length > 0) {
        await tx.constructionStatusStage.createMany({
          data: stageRows.map((stage) => ({
            constructionStatusId: id,
            stageId: stage.stageId,
            progress: stage.progress,
          })),
        });
      }
    }

    return tx.constructionStatus.findUniqueOrThrow({
      where: { id },
      include: adminConstructionStatusInclude,
    });
  });

  return toDetail(updated);
};

const deleteConstructionStatusFromDB = async (id: string) => {
  await findConstructionStatusDetail(id);

  const deleted = await prisma.constructionStatus.delete({
    where: { id },
    include: adminConstructionStatusInclude,
  });

  return toDetail(deleted);
};

export const adminConstructionStatusService = {
  getAllConstructionStatusesFromDB,
  getConstructionStatusByIdFromDB,
  getConstructionStatusOptionsFromDB,
  createConstructionStatusInDB,
  updateConstructionStatusFromDB,
  deleteConstructionStatusFromDB,
};
