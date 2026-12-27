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

  if (filters.searchTerms.length > 0) {
    where.OR = filters.searchTerms.flatMap((term) => buildPropertySearchWhere(term).OR ?? []);
  }

  return where;
};

export const createAssistantService = (db: AssistantDb) => {
  const ask = async (question: string): Promise<AssistantAnswer> => {
    // Locations are read first so the matcher can use the database's own names
    // instead of a hardcoded list.
    const locations = await db.location.findMany({
      select: assistantLocationSelect,
      orderBy: { name: "asc" },
    });

    let filters = buildPropertyFilters(question, locations);
    let where = buildAssistantPropertyWhere(filters);

    // Free-text words are a guess. If they narrow the result to nothing, drop
    // them and keep the structured filters (location / type / status) instead
    // of telling the visitor nothing matches.
    if (filters.searchTerms.length > 0 && (await db.property.count({ where })) === 0) {
      const relaxed = { ...filters, searchTerms: [] };
      const relaxedWhere = buildAssistantPropertyWhere(relaxed);

      if ((await db.property.count({ where: relaxedWhere })) > 0) {
        filters = relaxed;
        where = relaxedWhere;
      }
    }

    const asksForPeople = isPeopleQuestion(question);
    const personWhere = buildPersonWhere(
      asksForPeople ? detectDepartment(question) : undefined,
      asksForPeople && asksForManager(question),
    );

    const [
      total,
      statusRows,
      typeRows,
      propertyRows,
      peopleTotal,
      peopleKindRows,
      peopleRows,
      company,
    ] = await Promise.all([
      db.property.count({ where }),
      db.property.groupBy({ by: ["status"], where, _count: { _all: true } }),
      db.property.groupBy({ by: ["type"], where, _count: { _all: true } }),
      db.property.findMany({
        where,
        select: publicPropertySelect,
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: MAX_PROPERTY_ITEMS,
      }),
      asksForPeople ? db.person.count({ where: personWhere }) : 0,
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
      db.companyProfile.findFirst({
        where: { isPublic: true },
        select: publicCompanySelect,
      }),
    ]);

    const byStatus = emptyStatusCounts();
    for (const row of statusRows) {
      byStatus[row.status] = row._count._all;
    }

    const byType = emptyTypeCounts();
    for (const row of typeRows) {
      byType[row.type] = row._count._all;
    }

    const peopleByKind = emptyPersonCounts();
    for (const row of peopleKindRows) {
      peopleByKind[row.kind] = row._count._all;
    }

    const topics = ["properties"];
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
      company: company as AssistantCompanyItem | null,
    };
  };

  return { ask };
};

export const assistantService = createAssistantService(prisma);
