import type { Prisma, PrismaClient } from "../../../prisma/generated/prisma/client";
import { PersonKind, PropertyStatus, PropertyType } from "../../../prisma/generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { buildPropertySearchWhere } from "../property/property.include";
import {
  asksForManager,
  buildPropertyFilters,
  detectDepartment,
  isPeopleQuestion,
} from "./assistant.filters";
import type {
  AssistantAnswer,
  AssistantCompanyItem,
  AssistantFilters,
  AssistantLocation,
  AssistantPersonItem,
  AssistantPropertyItem,
} from "./assistant.interface";
import {
  assistantLocationSelect,
  publicCompanySelect,
  publicPersonSelect,
  publicPropertySelect,
} from "./assistant.select";

/**
 * Retrieval service for the public assistant.
 *
 * It answers "what do we know about <question>" with database facts only:
 *  - property rows filtered by location / type / status (always `isPublished`),
 *  - counts computed by PostgreSQL (`count` + `groupBy`), never by a model,
 *  - public people and company rows when the question asks for them.
 *
 * No vector database: the question is turned into Prisma filters by
 * `assistant.filters.ts` and the database does the matching and counting.
 *
 * The returned object is structured context for a later answer step. This
 * service never calls an AI provider and never returns a generated sentence.
 */

/** The slice of the Prisma client the assistant needs (injectable for tests). */
export type AssistantDb = Pick<
  PrismaClient,
  "location" | "property" | "person" | "companyProfile"
>;

const MAX_PROPERTY_ITEMS = 10;
const MAX_PEOPLE_ITEMS = 40;
/** Locations change rarely, so they are not re-read for every question. */
const DEFAULT_LOCATION_TTL_MS = 60_000;

const emptyStatusCounts = (): Record<PropertyStatus, number> => ({
  [PropertyStatus.UPCOMING]: 0,
  [PropertyStatus.ONGOING]: 0,
  [PropertyStatus.COMPLETED]: 0,
});

const emptyTypeCounts = (): Record<PropertyType, number> => ({
  [PropertyType.RESIDENTIAL]: 0,
  [PropertyType.COMMERCIAL]: 0,
  [PropertyType.LAND]: 0,
});

const emptyPersonCounts = (): Record<PersonKind, number> => ({
  [PersonKind.CHAIRMAN]: 0,
  [PersonKind.DIRECTOR]: 0,
  [PersonKind.EMPLOYEE]: 0,
});

/**
 * Public people only, narrowed to a department or a manager when the question
 * asks for one ("who is your finance head").
 */
export const buildPersonWhere = (
  department?: import("../../../prisma/generated/prisma/enums").DepartmentName,
  wantsManager = false,
): Prisma.PersonWhereInput => {
  const where: Prisma.PersonWhereInput = { isPublic: true };
  const or: Prisma.PersonWhereInput[] = [];

  if (department) {
    or.push({ department });
  }

  if (wantsManager) {
    or.push({ position: { contains: "manager", mode: "insensitive" } });
  }

  if (or.length > 0) {
    where.OR = or;
  }

  return where;
};

/**
 * Public properties only — the same rule `property.service.ts` applies to the
 * public property endpoints. Every assistant query reuses this where clause.
 */
export const buildAssistantPropertyWhere = (
  filters: AssistantFilters,
): Prisma.PropertyWhereInput => {
  const where: Prisma.PropertyWhereInput = { isPublished: true };

  if (filters.type) {
    where.type = filters.type;
  }

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.locationSlugs.length > 0) {
    where.location = { slug: { in: filters.locationSlugs } };
  }

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.price = { gte: filters.minPrice, lte: filters.maxPrice };
  }

  if (filters.minArea !== undefined || filters.maxArea !== undefined) {
    where.area = { gte: filters.minArea, lte: filters.maxArea };
  }

  if (filters.bedrooms !== undefined) {
    where.bedrooms = filters.bedrooms;
  }

  if (filters.searchTerms.length > 0) {
    where.OR = filters.searchTerms.flatMap((term) => buildPropertySearchWhere(term).OR ?? []);
  }

  return where;
};

export const createAssistantService = (
  db: AssistantDb,
  options: { locationTtlMs?: number; now?: () => number } = {},
) => {
  const locationTtlMs = options.locationTtlMs ?? DEFAULT_LOCATION_TTL_MS;
  const now = options.now ?? (() => Date.now());
  let cachedLocations: { rows: AssistantLocation[]; expiresAt: number } | null = null;

  const readLocations = async (): Promise<AssistantLocation[]> => {
    if (cachedLocations && cachedLocations.expiresAt > now()) {
      return cachedLocations.rows;
    }

    const rows = await db.location.findMany({
      select: assistantLocationSelect,
      orderBy: { name: "asc" },
    });
    cachedLocations = { rows, expiresAt: now() + locationTtlMs };

    return rows;
  };

  /** One query that yields the total and both breakdowns. */
  const countProperties = async (where: Prisma.PropertyWhereInput) =>
    db.property.groupBy({ by: ["status", "type"], where, _count: { _all: true } });

  let cachedCompany: { row: AssistantCompanyItem | null; expiresAt: number } | null = null;

  const readCompany = async (): Promise<AssistantCompanyItem | null> => {
    if (cachedCompany && cachedCompany.expiresAt > now()) {
      return cachedCompany.row;
    }

    const row = (await db.companyProfile.findFirst({
      where: { isPublic: true },
      select: publicCompanySelect,
    })) as AssistantCompanyItem | null;
    cachedCompany = { row, expiresAt: now() + locationTtlMs };

    return row;
  };

  /**
   * `filters` replaces what the question's own words would select (the chat
   * passes its conversation memory). `properties: false` skips the listings.
   */
  const ask = async (
    question: string,
    request: { filters?: AssistantFilters; properties?: boolean } = {},
  ): Promise<AssistantAnswer> => {
    const withProperties = request.properties !== false;
    // Locations are read first so the matcher can use the database's own names
    // instead of a hardcoded list.
    const locations = await readLocations();

    let filters = request.filters ?? buildPropertyFilters(question, locations);
    let where = buildAssistantPropertyWhere(filters);

    // Free-text words are a guess. If they narrow the result to nothing, drop
    // them and keep the structured filters (location / type / status) instead
    // of telling the visitor nothing matches.
    let propertyGroups: Awaited<ReturnType<typeof countProperties>> | null = null;

    if (withProperties && filters.searchTerms.length > 0) {
      propertyGroups = await countProperties(where);

      if (propertyGroups.length === 0) {
        const relaxed = { ...filters, searchTerms: [] };
        const relaxedWhere = buildAssistantPropertyWhere(relaxed);
        const relaxedGroups = await countProperties(relaxedWhere);

        if (relaxedGroups.length > 0) {
          filters = relaxed;
          where = relaxedWhere;
          propertyGroups = relaxedGroups;
        }
      }
    }

    const asksForPeople = isPeopleQuestion(question);
    const personWhere = buildPersonWhere(
      asksForPeople ? detectDepartment(question) : undefined,
      asksForPeople && asksForManager(question),
    );

    const [groupRows, propertyRows, peopleKindRows, peopleRows, company] = await Promise.all([
      withProperties ? (propertyGroups ?? countProperties(where)) : [],
      withProperties
        ? db.property.findMany({
            where,
            select: publicPropertySelect,
            orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
            take: MAX_PROPERTY_ITEMS,
          })
        : [],
      asksForPeople
        ? db.person.groupBy({
            by: ["kind"],
            where: personWhere,
            _count: { _all: true },
          })
        : [],
      asksForPeople
        ? db.person.findMany({
            where: personWhere,
            select: publicPersonSelect,
            // Chairperson first, then leadership, then the directory.
            orderBy: [{ kind: "asc" }, { displayOrder: "asc" }],
            take: MAX_PEOPLE_ITEMS,
          })
        : [],
      readCompany(),
    ]);

    let total = 0;
    const byStatus = emptyStatusCounts();
    const byType = emptyTypeCounts();
    for (const row of groupRows) {
      total += row._count._all;
      byStatus[row.status] += row._count._all;
      byType[row.type] += row._count._all;
    }

    let peopleTotal = 0;
    const peopleByKind = emptyPersonCounts();
    for (const row of peopleKindRows) {
      peopleTotal += row._count._all;
      peopleByKind[row.kind] = row._count._all;
    }

    const topics = withProperties ? ["properties"] : [];
    if (asksForPeople) {
      topics.push("people");
    }
    if (company) {
      topics.push("company");
    }

    return {
      question,
      filters,
      topics,
      properties: {
        // Real database totals, not a model's guess.
        total,
        byStatus,
        byType,
        returned: propertyRows.length,
        items: propertyRows as AssistantPropertyItem[],
      },
      people: {
        total: peopleTotal,
        byKind: peopleByKind,
        items: peopleRows as AssistantPersonItem[],
      },
      company,
    };
  };

  return { ask, locations: readLocations, company: readCompany };
};

export type AssistantService = ReturnType<typeof createAssistantService>;

export const assistantService = createAssistantService(prisma);
