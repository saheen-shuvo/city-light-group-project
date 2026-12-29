import { createHash } from "node:crypto";
import httpStatus from "http-status";
import type { Prisma, PrismaClient } from "../../../prisma/generated/prisma/client";
import { AdminStatus, LeadStatus, type LeadType } from "../../../prisma/generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { parsePagination } from "../../utils/pagination";
import { analyticsService } from "../analytics/analytics.service";
import { assistantService } from "../assistant/assistant.service";
import { readState } from "../chat/chat.memory";
import { describeFilters } from "../chat/chat.replies";
import { CHAT_CONSENT_VERSION, normalizePhone } from "../chat/chat.session.validation";
import {
  dhakaDate,
  LEAD_CONSENT_VERSION,
  type TCreateLeadPayload,
  toDate,
  type TSearchLeadsPayload,
  type TUpdateLeadPayload,
} from "./lead.validation";

export type LeadDb = Pick<
  PrismaClient,
  "salesLead" | "leadNote" | "chatSession" | "property" | "admin"
>;

/** A visitor repeating themselves cannot grow one lead without end. */
const MAX_REPEAT_NOTES = 20;
const MAX_NOTES_SHOWN = 100;

/**
 * One open lead per registered visitor, kind of request and project. A phone
 * number or email is never verified, so it identifies nobody: two visitors who
 * give the same one stay two leads.
 */
export const openKey = (visitorId: string, type: LeadType, propertyId: string | null) =>
  createHash("sha256").update(`${visitorId}|${type}|${propertyId ?? ""}`).digest("hex");

const isDuplicate = (error: unknown) => (error as { code?: string }).code === "P2002";

export const buildLeadWhere = (
  query: TSearchLeadsPayload,
  today: Date,
): Prisma.SalesLeadWhereInput => {
  const where: Prisma.SalesLeadWhereInput = {
    ...(query.status && { status: query.status }),
    ...(query.type && { type: query.type }),
    ...(query.assignedToId && {
      assignedToId: query.assignedToId === "unassigned" ? null : query.assignedToId,
    }),
  };

  if (query.followUp) {
    where.followUpAt =
      query.followUp === "overdue"
        ? { lt: today }
        : query.followUp === "today"
          ? { equals: today }
          : { gt: today };
    // A closed lead has nothing left to follow up.
    where.AND = { status: { not: LeadStatus.CLOSED } };
  }

  if (query.search) {
    const text = { contains: query.search, mode: "insensitive" as const };
    where.OR = [{ fullName: text }, { email: text }, { propertyTitle: text }];
    const phone = normalizePhone(query.search).replace(/^\+?88(?=0)/, "");
    if (/^\+?\d{3,}$/.test(phone)) where.OR.push({ phone: { contains: phone } });
  }

  return where;
};

const listSelect = {
  id: true,
  type: true,
  status: true,
  fullName: true,
  phone: true,
  propertyTitle: true,
  followUpAt: true,
  createdAt: true,
  readAt: true,
  assignedTo: { select: { id: true, name: true } },
} satisfies Prisma.SalesLeadSelect;

const detailSelect = {
  ...listSelect,
  email: true,
  locale: true,
  message: true,
  requirements: true,
  preferredDate: true,
  consentedAt: true,
  updatedAt: true,
  property: { select: { slug: true } },
  notes: {
    select: { id: true, kind: true, authorName: true, body: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: MAX_NOTES_SHOWN,
  },
} satisfies Prisma.SalesLeadSelect;

export const createLeadService = (
  db: LeadDb,
  options: {
    locations?: () => Promise<{ slug: string; name: string }[]>;
    now?: () => number;
    /** Counts a newly filed lead. */
    record?: (type: LeadType) => Promise<void>;
  } = {},
) => {
  const now = options.now ?? Date.now;
  const locations = options.locations ?? assistantService.locations;

  /** What the visitor told the assistant, for whoever calls them back. */
  const summarize = async (state: unknown) => {
    const { memory } = readState(state);
    const names = new Map((await locations()).map((place) => [place.slug, place.name]));
    const wants = describeFilters(memory, "en", names).trim().replace(/^\(|\)$/g, "");
    const viewed = memory.projects.join(", ");

    return (
      [wants && `Looking for: ${wants}`, viewed && `Shown: ${viewed}`]
        .filter(Boolean)
        .join(". ")
        .slice(0, 500) || null
    );
  };

  /**
   * Contact details come from the registration, never from this request. A
   * repeat of an open request is added to it, and answered like the first, so
   * that nothing is learnt about other people's requests.
   */
  const submit = async (tokenHash: string, input: TCreateLeadPayload) => {
    const session = await db.chatSession.findUnique({
      where: { tokenHash },
      select: {
        state: true,
        visitor: {
          select: { id: true, fullName: true, phone: true, email: true, consentVersion: true },
        },
      },
    });
    if (!session) {
      throw new AppError(httpStatus.UNAUTHORIZED, "Please register to start chatting");
    }

    let property: { id: string; title: string } | null = null;
    if (input.propertySlug) {
      property = await db.property.findFirst({
        where: { slug: input.propertySlug, isPublished: true },
        select: { id: true, title: true },
      });
      if (!property) throw new AppError(httpStatus.NOT_FOUND, "Property not found");
    }

    const { visitor } = session;
    const key = openKey(visitor.id, input.type, property?.id ?? null);
    const data = {
      type: input.type,
      fullName: visitor.fullName,
      phone: visitor.phone,
      email: visitor.email,
      locale: input.locale,
      message: input.message ?? null,
      // Preferences are only read if the visitor agreed to the chat being saved.
      requirements:
        visitor.consentVersion === CHAT_CONSENT_VERSION ? await summarize(session.state) : null,
      preferredDate:
        input.type === "SITE_VISIT" && input.preferredDate ? toDate(input.preferredDate) : null,
      propertyId: property?.id ?? null,
      propertyTitle: property?.title ?? null,
      visitorId: visitor.id,
      consentVersion: LEAD_CONSENT_VERSION,
      consentedAt: new Date(now()),
      openKey: key,
    };

    // The second attempt covers a lead closed between the two statements.
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        await db.salesLead.create({ data, select: { id: true } });
        await options.record?.(input.type);
        return;
      } catch (error) {
        if (!isDuplicate(error)) throw error;
      }

      const existing = await db.salesLead.findUnique({
        where: { openKey: key },
        select: { id: true, _count: { select: { notes: { where: { kind: "REPEAT" } } } } },
      });
      if (!existing) continue;

      if (existing._count.notes < MAX_REPEAT_NOTES) {
        const added = [
          input.message && `Message: ${input.message}`,
          input.preferredDate && `Preferred date: ${input.preferredDate}`,
        ].filter(Boolean);
        await db.salesLead.update({
          where: { id: existing.id },
          data: {
            notes: {
              create: {
                kind: "REPEAT",
                authorName: "Chat assistant",
                body: ["The visitor asked again.", ...added].join(" ").slice(0, 2000),
              },
            },
            // Something new to look at.
            readAt: null,
            updatedAt: new Date(now()),
          },
          select: { id: true },
        });
      }
      return;
    }

    throw new AppError(httpStatus.CONFLICT, "Please try again");
  };

  const search = async (query: TSearchLeadsPayload) => {
    const { page, limit, skip } = parsePagination(query.page, query.limit);
    const where = buildLeadWhere(query, dhakaDate(now()));
    const [leads, total] = await Promise.all([
      db.salesLead.findMany({
        where,
        select: listSelect,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip,
        take: limit,
      }),
      db.salesLead.count({ where }),
    ]);

    return { leads, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  };

  const notFound = () => new AppError(httpStatus.NOT_FOUND, "Lead not found");

  const get = async (id: string) => {
    const lead = await db.salesLead.findUnique({ where: { id }, select: detailSelect });
    if (!lead) throw notFound();

    return lead;
  };

  /** Names and ids only. */
  const assignees = () =>
    db.admin.findMany({
      where: { status: AdminStatus.ACTIVE },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });

  /** Status, assignment and date changes are written to the timeline. */
  const update = async (id: string, changes: TUpdateLeadPayload, authorName: string) => {
    const current = await db.salesLead.findUnique({
      where: { id },
      select: {
        status: true,
        type: true,
        propertyId: true,
        visitorId: true,
        followUpAt: true,
        assignedTo: { select: { id: true, name: true } },
      },
    });
    if (!current) throw notFound();

    let assignee: { id: string; name: string } | null = null;
    if (changes.assignedToId) {
      assignee = await db.admin.findFirst({
        where: { id: changes.assignedToId, status: AdminStatus.ACTIVE },
        select: { id: true, name: true },
      });
      if (!assignee) throw new AppError(httpStatus.BAD_REQUEST, "That admin cannot be assigned");
    }

    const history: string[] = [];
    const data: Prisma.SalesLeadUncheckedUpdateInput = {};

    if (changes.status && changes.status !== current.status) {
      history.push(`Status: ${current.status} → ${changes.status}`);
      data.status = changes.status;
      // Closing frees the key; reopening takes it back.
      if (changes.status === LeadStatus.CLOSED) {
        data.openKey = null;
      } else if (current.status === LeadStatus.CLOSED && current.visitorId) {
        data.openKey = openKey(current.visitorId, current.type, current.propertyId);
      }
    }
    if (
      changes.assignedToId !== undefined &&
      changes.assignedToId !== (current.assignedTo?.id ?? null)
    ) {
      history.push(
        `Assigned: ${current.assignedTo?.name ?? "nobody"} → ${assignee?.name ?? "nobody"}`,
      );
      data.assignedToId = changes.assignedToId;
    }
    const before = current.followUpAt?.toISOString().slice(0, 10) ?? null;
    if (changes.followUpAt !== undefined && changes.followUpAt !== before) {
      history.push(`Follow-up: ${before ?? "none"} → ${changes.followUpAt ?? "none"}`);
      data.followUpAt = changes.followUpAt ? toDate(changes.followUpAt) : null;
    }
    if (history.length === 0) return get(id);

    try {
      // One write, so a change is never saved without its history.
      return await db.salesLead.update({
        where: { id },
        data: {
          ...data,
          notes: { create: { kind: "CHANGE", authorName, body: history.join(". ") } },
        },
        select: detailSelect,
      });
    } catch (error) {
      if (isDuplicate(error)) {
        throw new AppError(httpStatus.CONFLICT, "This person already has an open lead like this");
      }
      throw error;
    }
  };

  /** Read by the team as a whole; the first time is what is kept. */
  const markRead = async (id: string) => {
    await db.salesLead.updateMany({
      where: { id, readAt: null },
      data: { readAt: new Date(now()) },
    });
  };

  const addNote = async (id: string, authorName: string, body: string) => {
    // Touching the lead also restarts its retention period.
    const { count } = await db.salesLead.updateMany({
      where: { id },
      data: { updatedAt: new Date(now()) },
    });
    if (count === 0) throw notFound();

    await db.leadNote.create({ data: { leadId: id, authorName, body }, select: { id: true } });
  };

  const remove = async (id: string) => {
    const { count } = await db.salesLead.deleteMany({ where: { id } });
    if (count === 0) throw notFound();
  };

  return { submit, search, get, assignees, update, addNote, markRead, remove };
};

export type LeadService = ReturnType<typeof createLeadService>;

export const leadService = createLeadService(prisma, {
  record: analyticsService.recordLead,
});
