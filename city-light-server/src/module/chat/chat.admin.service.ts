import httpStatus from "http-status";
import type { Prisma, PrismaClient } from "../../../prisma/generated/prisma/client";
import config from "../../config";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { parsePagination } from "../../utils/pagination";
import type { TSearchChatVisitorsPayload } from "./chat.admin.validation";
import { type ChatRetention, chatRetention } from "./chat.retention";
import { normalizePhone } from "./chat.session.validation";

export type ChatAdminDb = Pick<PrismaClient, "chatVisitor" | "chatSession" | "salesLead">;

/** Everything the dashboard shows about a visitor, and nothing else. */
const visitorSelect = {
  id: true,
  fullName: true,
  phone: true,
  email: true,
  createdAt: true,
  lastActivityAt: true,
} satisfies Prisma.ChatVisitorSelect;

const RECENT_LIMIT = 5;
const DAY_MS = 24 * 60 * 60 * 1000;
/** Bangladesh is UTC+6 all year. */
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

export const startOfDhakaDay = (time: number) =>
  new Date(Math.floor((time + DHAKA_OFFSET_MS) / DAY_MS) * DAY_MS - DHAKA_OFFSET_MS);

export const buildVisitorWhere = (search: string | undefined): Prisma.ChatVisitorWhereInput => {
  if (!search) {
    return {};
  }

  const or: Prisma.ChatVisitorWhereInput[] = [
    { fullName: { contains: search, mode: "insensitive" } },
    { email: { contains: search, mode: "insensitive" } },
  ];
  // Numbers are stored as typed, with or without the country code, so the
  // "+88" prefix is dropped to match both.
  const phone = normalizePhone(search).replace(/^\+?88(?=0)/, "");

  if (/^\+?\d{3,}$/.test(phone)) {
    or.push({ phone: { contains: phone } });
  }

  return { OR: or };
};

export const createChatAdminService = (
  db: ChatAdminDb,
  retention: ChatRetention,
  now: () => number = Date.now,
) => {
  const overview = async () => {
    const currentTime = now();
    const [totalVisitors, newToday, activeSessions, recent, unreadLeads] = await Promise.all([
      db.chatVisitor.count(),
      db.chatVisitor.count({ where: { createdAt: { gte: startOfDhakaDay(currentTime) } } }),
      db.chatSession.count({ where: { expiresAt: { gt: new Date(currentTime) } } }),
      db.chatVisitor.findMany({
        select: visitorSelect,
        orderBy: { createdAt: "desc" },
        take: RECENT_LIMIT,
      }),
      db.salesLead.count({ where: { readAt: null } }),
    ]);

    return {
      totalVisitors,
      newToday,
      activeSessions,
      unreadLeads,
      recent,
      retentionDays: retention.retentionDays,
      sessionDays: config.chat_session_ttl_days,
    };
  };

  const search = async (query: TSearchChatVisitorsPayload) => {
    const { page, limit, skip } = parsePagination(query.page, query.limit);
    const where = buildVisitorWhere(query.search);
    const [visitors, total] = await Promise.all([
      db.chatVisitor.findMany({
        where,
        select: visitorSelect,
        // The id keeps pages stable when two rows share a timestamp.
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip,
        take: limit,
      }),
      db.chatVisitor.count({ where }),
    ]);

    return { visitors, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  };

  /**
   * Erases the person: their leads here, and their sessions by the database
   * cascade, which also signs the browser out.
   */
  const remove = async (id: string) => {
    await db.salesLead.deleteMany({ where: { visitorId: id } });
    const { count } = await db.chatVisitor.deleteMany({ where: { id } });

    if (count === 0) {
      throw new AppError(httpStatus.NOT_FOUND, "Visitor not found");
    }
  };

  return { overview, search, remove, cleanup: retention.purge };
};

export type ChatAdminService = ReturnType<typeof createChatAdminService>;

export const chatAdminService = createChatAdminService(prisma, chatRetention);
