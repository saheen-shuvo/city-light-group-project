import type { PrismaClient } from "../../../prisma/generated/prisma/client";
import config from "../../config";
import {
  STAT_RETENTION_DAYS,
  UNANSWERED_RETENTION_DAYS,
  VISIT_METRIC,
} from "../analytics/analytics.service";
import { prisma } from "../../lib/prisma";

export type ChatRetentionDb = Pick<PrismaClient, 
  "chatVisitor" | "chatSession" | "salesLead" | "chatDailyStat" | "unansweredQuestion"
>;

const DAY_MS = 24 * 60 * 60 * 1000;
const PURGE_INTERVAL_MS = 60 * 60 * 1000;

export const createChatRetention = (
  db: ChatRetentionDb,
  options: { retentionDays: number; now?: () => number },
) => {
  const { retentionDays, now = Date.now } = options;
  let lastPurgeAt: number | null = null;

  /**
   * Removes expired sessions, and visitors inactive for longer than the
   * retention period (their sessions go with them), and leads nobody has touched
   * for that long unless a follow-up is still ahead. 0 days keeps both.
   */
  const purge = async () => {
    const currentTime = now();
    const sessions = await db.chatSession.deleteMany({
      where: { expiresAt: { lte: new Date(currentTime) } },
    });
    const visitors =
      retentionDays > 0
        ? await db.chatVisitor.deleteMany({
            where: { lastActivityAt: { lt: new Date(currentTime - retentionDays * DAY_MS) } },
          })
        : { count: 0 };

    const cutoff = new Date(currentTime - retentionDays * DAY_MS);
    const leads =
      retentionDays > 0
        ? await db.salesLead.deleteMany({
            where: {
              updatedAt: { lt: cutoff },
              OR: [{ followUpAt: null }, { followUpAt: { lt: new Date(currentTime) } }],
            },
          })
        : { count: 0 };

    // Totals and question hashes have fixed limits of their own.
    await db.chatDailyStat.deleteMany({
      where: {
        day: { lt: new Date(currentTime - STAT_RETENTION_DAYS * DAY_MS) },
        metric: { not: VISIT_METRIC },
      },
    });
    await db.unansweredQuestion.deleteMany({
      where: { lastAskedAt: { lt: new Date(currentTime - UNANSWERED_RETENTION_DAYS * DAY_MS) } },
    });

    return { sessions: sessions.count, visitors: visitors.count, leads: leads.count };
  };

  /** For request paths: at most once an hour per instance, and never fails. */
  const purgeIfDue = async () => {
    if (lastPurgeAt !== null && now() - lastPurgeAt < PURGE_INTERVAL_MS) {
      return;
    }

    lastPurgeAt = now();
    await purge().catch(() => console.error("[chat-retention] cleanup failed"));
  };

  return { purge, purgeIfDue, retentionDays };
};

export type ChatRetention = ReturnType<typeof createChatRetention>;

export const chatRetention = createChatRetention(prisma, {
  retentionDays: config.chat_visitor_retention_days,
});
