import { createHash } from "node:crypto";
import { Prisma, type PrismaClient } from "../../../prisma/generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { dhakaDate, toDate } from "../lead/lead.validation";
import { normalizeQuestion } from "../chat/chat.understanding";

/**
 * Usage analytics kept as daily totals. Nothing here takes a visitor or session
 * id, and question wording is only ever kept by the rule below.
 */

export type AnalyticsDb = Pick<
  PrismaClient,
  | "$executeRaw"
  | "chatDailyStat"
  | "unansweredQuestion"
  | "chatVisitor"
  | "salesLead"
  | "location"
  | "property"
>;

/** A question's wording is stored once this many conversations have asked it. */
export const LABEL_THRESHOLD = 3;
export const STAT_RETENTION_DAYS = 395;
export const UNANSWERED_RETENTION_DAYS = 90;
/** Site visits: one row a day, kept for good so the total stays right. */
export const VISIT_METRIC = "visit";
const DEFAULT_RANGE_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
const TOP = 5;

export type AnswerEvent = {
  /** First question of a conversation. */
  started: boolean;
  fallback: boolean;
  unanswered: boolean;
  /** Provider requests actually made, retries included. */
  aiCalls: number;
  responseMs: number;
  locations: string[];
  project?: string;
  /** Contact details already removed. Only set if the chat may be saved. */
  question?: string;
};

type Stat = [metric: string, key: string, total?: number, count?: number];

export const answerStats = (event: AnswerEvent): Stat[] => {
  const ms = Math.max(0, Math.min(Math.round(event.responseMs), 120_000));
  const stats: Stat[] = [
    ["answer", "", ms],
    ["speed", ms < 500 ? "lt500" : ms < 2000 ? "lt2000" : ms < 5000 ? "lt5000" : "gte5000"],
  ];
  if (event.started) stats.push(["conversation", ""]);
  if (event.fallback) stats.push(["fallback", ""]);
  if (event.unanswered) stats.push(["unanswered", ""]);
  if (event.aiCalls > 0) stats.push(["ai_call", "", 0, event.aiCalls]);
  for (const slug of new Set(event.locations.slice(0, 5))) stats.push(["location", slug]);
  if (event.project) stats.push(["project", event.project]);

  return stats;
};

export const createAnalyticsService = (db: AnalyticsDb, now: () => number = Date.now) => {
  /** One statement, however many totals it touches. */
  const add = async (stats: Stat[]) => {
    const day = dhakaDate(now());
    const rows = stats.map(
      ([metric, key, total = 0, count = 1]) =>
        Prisma.sql`(${day}, ${metric}, ${key.slice(0, 200)}, ${count}, ${total})`,
    );
    await db.$executeRaw`
      INSERT INTO "chat_daily_stats" ("day", "metric", "key", "count", "total")
      VALUES ${Prisma.join(rows)}
      ON CONFLICT ("day", "metric", "key") DO UPDATE
      SET "count" = "chat_daily_stats"."count" + EXCLUDED."count",
          "total" = "chat_daily_stats"."total" + EXCLUDED."total"`;
  };

  const addUnanswered = async (question: string) => {
    const wording = question.trim().slice(0, 200);
    const hash = createHash("sha256").update(normalizeQuestion(wording)).digest("hex");
    const asked = new Date(now());
    await db.$executeRaw`
      INSERT INTO "unanswered_questions" ("hash", "count", "lastAskedAt")
      VALUES (${hash}, 1, ${asked})
      ON CONFLICT ("hash") DO UPDATE
      SET "count" = "unanswered_questions"."count" + 1,
          "lastAskedAt" = ${asked},
          "label" = COALESCE(
            "unanswered_questions"."label",
            CASE WHEN "unanswered_questions"."count" + 1 >= ${LABEL_THRESHOLD}
              THEN ${wording} END)`;
  };

  /** Measuring must never cost a visitor their answer or their request. */
  const safely = (work: Promise<unknown>) =>
    work.then(
      () => {},
      () => console.error("[analytics] not recorded"),
    );

  const recordAnswer = (event: AnswerEvent) =>
    safely(
      Promise.all([
        add(answerStats(event)),
        event.unanswered && event.question ? addUnanswered(event.question) : null,
      ]),
    );

  const recordLead = (type: string) => safely(add([["lead", type]]));

  /** Unlike the totals above, the caller is told when this fails. */
  const recordVisit = () => add([[VISIT_METRIC, ""]]);

  const visits = async () => {
    const today = dhakaDate(now());
    const weekStart = new Date(today.getTime() - 6 * DAY_MS);
    const [all, rows] = await Promise.all([
      db.chatDailyStat.aggregate({ where: { metric: VISIT_METRIC }, _sum: { count: true } }),
      db.chatDailyStat.findMany({
        where: { metric: VISIT_METRIC, day: { gte: weekStart, lte: today } },
        select: { day: true, count: true },
      }),
    ]);
    const last7Days = Array.from({ length: 7 }, (_, index) => {
      const day = new Date(weekStart.getTime() + index * DAY_MS);

      return {
        date: day.toISOString().slice(0, 10),
        label: day.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
        visits: rows.find((row) => row.day.getTime() === day.getTime())?.count ?? 0,
      };
    });

    return { total: all._sum.count ?? 0, today: last7Days[6]?.visits ?? 0, last7Days };
  };

  const summary = async (query: { from?: string; to?: string } = {}) => {
    const to = query.to ? toDate(query.to) : dhakaDate(now());
    const from = query.from
      ? toDate(query.from)
      : new Date(to.getTime() - (DEFAULT_RANGE_DAYS - 1) * DAY_MS);
    const days = { gte: from, lte: to };
    // The same Dhaka days, for timestamp columns.
    const instants = {
      gte: new Date(from.getTime() - DHAKA_OFFSET_MS),
      lt: new Date(to.getTime() + DAY_MS - DHAKA_OFFSET_MS),
    };

    const [totals, series, visitors, converted, leadStatuses, unanswered] = await Promise.all([
      db.chatDailyStat.groupBy({
        by: ["metric", "key"],
        where: { day: days },
        _sum: { count: true, total: true },
      }),
      db.chatDailyStat.groupBy({
        by: ["day", "metric"],
        where: { day: days, metric: { in: ["conversation", "lead", "answer"] } },
        _sum: { count: true },
      }),
      db.chatVisitor.count({ where: { createdAt: instants } }),
      // Of those visitors, how many have asked to be contacted.
      db.chatVisitor.count({ where: { createdAt: instants, leads: { some: {} } } }),
      db.salesLead.groupBy({
        by: ["status"],
        where: { createdAt: instants },
        _count: { _all: true },
      }),
      db.unansweredQuestion.findMany({
        where: { lastAskedAt: instants, label: { not: null } },
        select: { label: true, count: true },
        orderBy: { count: "desc" },
        take: 10,
      }),
    ]);

    const of = (metric: string) => totals.filter((row) => row.metric === metric);
    const count = (metric: string) =>
      of(metric).reduce((sum, row) => sum + (row._sum.count ?? 0), 0);
    const top = (metric: string) =>
      of(metric)
        .map((row) => ({ key: row.key, count: row._sum.count ?? 0 }))
        .sort((a, b) => b.count - a.count)
        .slice(0, TOP);
    const popularLocations = top("location");
    const popularProjects = top("project");
    const [places, properties] = await Promise.all([
      popularLocations.length
        ? db.location.findMany({
            where: { slug: { in: popularLocations.map((row) => row.key) } },
            select: { slug: true, name: true },
          })
        : [],
      popularProjects.length
        ? db.property.findMany({
            where: { slug: { in: popularProjects.map((row) => row.key) } },
            select: { slug: true, title: true },
          })
        : [],
    ]);
    const answers = count("answer");

    const byDay = new Map<string, { conversations: number; answers: number; leads: number }>();
    for (let time = from.getTime(); time <= to.getTime(); time += DAY_MS) {
      byDay.set(new Date(time).toISOString().slice(0, 10), {
        conversations: 0,
        answers: 0,
        leads: 0,
      });
    }
    const names = { conversation: "conversations", answer: "answers", lead: "leads" } as const;
    for (const row of series) {
      const day = byDay.get(row.day.toISOString().slice(0, 10));
      if (day) day[names[row.metric as keyof typeof names]] += row._sum.count ?? 0;
    }

    return {
      from: from.toISOString().slice(0, 10),
      to: to.toISOString().slice(0, 10),
      visitors,
      convertedVisitors: converted,
      conversations: count("conversation"),
      answers,
      leads: count("lead"),
      fallbacks: count("fallback"),
      unanswered: count("unanswered"),
      aiCalls: count("ai_call"),
      averageResponseMs: answers
        ? Math.round(of("answer").reduce((sum, row) => sum + (row._sum.total ?? 0), 0) / answers)
        : null,
      responseTimes: Object.fromEntries(of("speed").map((row) => [row.key, row._sum.count ?? 0])),
      leadTypes: top("lead"),
      leadStatuses: leadStatuses.map((row) => ({ key: row.status, count: row._count._all })),
      locations: popularLocations.map((row) => ({
        name: places.find((place) => place.slug === row.key)?.name ?? row.key,
        count: row.count,
      })),
      projects: popularProjects.map((row) => ({
        name: properties.find((item) => item.slug === row.key)?.title ?? row.key,
        count: row.count,
      })),
      questions: unanswered.map((row) => ({ question: row.label as string, count: row.count })),
      daily: [...byDay].map(([day, values]) => ({ day, ...values })),
    };
  };

  return { recordAnswer, recordLead, recordVisit, visits, summary };
};

export type AnalyticsService = ReturnType<typeof createAnalyticsService>;

export const analyticsService = createAnalyticsService(prisma);
