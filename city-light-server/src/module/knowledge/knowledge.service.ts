import type { Prisma, PrismaClient } from "../../../prisma/generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { parsePagination } from "../../utils/pagination";
import { answerCache } from "../chat/chat.service";
import { normalizeText } from "./knowledge.search";
import type {
  TKnowledgeContent,
  TListKnowledgeQuery,
  TUpdateKnowledge,
} from "./knowledge.validation";

export type KnowledgeDb = Pick<PrismaClient, "knowledgeEntry">;

export const buildKnowledgeWhere = (
  query: TListKnowledgeQuery,
): Prisma.KnowledgeEntryWhereInput => {
  const where: Prisma.KnowledgeEntryWhereInput = {};

  if (query.category) {
    where.category = query.category;
  }

  if (query.status) {
    where.isPublished = query.status === "published";
  }

  if (query.search) {
    const contains = { contains: normalizeText(query.search), mode: "insensitive" } as const;
    where.OR = [
      { titleEn: contains },
      { titleBn: contains },
      { contentEn: contains },
      { contentBn: contains },
      { keywords: contains },
    ];
  }

  return where;
};

/** `onChange` drops cached answers, so edits are not hidden behind them. */
export const createKnowledgeService = (db: KnowledgeDb, onChange: () => void = () => {}) => {
  const list = async (query: TListKnowledgeQuery = {}) => {
    const { page, limit, skip } = parsePagination(query.page, query.limit);
    const where = buildKnowledgeWhere(query);
    const [entries, total] = await Promise.all([
      db.knowledgeEntry.findMany({
        where,
        orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
        skip,
        take: limit,
      }),
      db.knowledgeEntry.count({ where }),
    ]);

    return { entries, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  };

  const create = async (data: TKnowledgeContent) => {
    const entry = await db.knowledgeEntry.create({ data, select: { id: true } });
    onChange();

    return entry;
  };

  /** A missing id surfaces as Prisma P2025, which the error handler makes a 404. */
  const update = async (id: string, data: TUpdateKnowledge) => {
    await db.knowledgeEntry.update({ where: { id }, data, select: { id: true } });
    onChange();
  };

  const remove = async (id: string) => {
    await db.knowledgeEntry.delete({ where: { id }, select: { id: true } });
    onChange();
  };

  /** Adds entries as drafts, skipping titles that are already there. */
  const importDrafts = async (entries: TKnowledgeContent[]) => {
    const existing = await db.knowledgeEntry.findMany({
      select: { titleEn: true, titleBn: true },
    });
    const titles = new Set(existing.flatMap((row) => [row.titleEn, row.titleBn]).filter(Boolean));
    const fresh = entries.filter(
      (entry) => !titles.has(entry.titleEn) && !titles.has(entry.titleBn),
    );

    if (fresh.length > 0) {
      await db.knowledgeEntry.createMany({
        data: fresh.map((entry) => ({ ...entry, isPublished: false })),
      });
    }

    return { added: fresh.length, skipped: entries.length - fresh.length };
  };

  return { list, create, update, remove, importDrafts };
};

export type KnowledgeService = ReturnType<typeof createKnowledgeService>;

export const knowledgeService = createKnowledgeService(prisma, () => answerCache.clear());
