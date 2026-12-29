import { createHash, randomBytes } from "node:crypto";
import { Prisma, type PrismaClient } from "../../../prisma/generated/prisma/client";
import config from "../../config";
import { prisma } from "../../lib/prisma";
import { applyTurn, type ChatState } from "./chat.memory";
import { type ChatRetention, chatRetention } from "./chat.retention";
import { CHAT_CONSENT_VERSION, type TRegisterChatVisitorPayload } from "./chat.session.validation";

export const CHAT_SESSION_TTL_MS = config.chat_session_ttl_days * 24 * 60 * 60 * 1000;
/** Activity is written at most this often per session. */
export const ACTIVITY_INTERVAL_MS = 5 * 60 * 1000;

export type ChatSessionDb = Pick<PrismaClient, "chatVisitor" | "chatSession">;

/** Each round one waiting writer succeeds, so this covers a burst of requests. */
const SAVE_ATTEMPTS = 10;

export type ChatSessionInfo = {
  expiresAt: Date;
  /** Whether the visitor agreed to the current wording about saving chats. */
  consented: boolean;
  state?: unknown;
};

export const hashChatToken = (token: string) => createHash("sha256").update(token).digest("hex");

export const createChatSessionService = (
  db: ChatSessionDb,
  now: () => number = Date.now,
  retention?: Pick<ChatRetention, "purgeIfDue">,
) => {
  /**
   * Always creates a new visitor. A matching phone or email proves nothing about
   * who is typing, so it never opens or extends an earlier record.
   */
  const register = async (input: TRegisterChatVisitorPayload, previousToken?: string) => {
    const token = randomBytes(32).toString("base64url");
    const expiresAt = new Date(now() + CHAT_SESSION_TTL_MS);

    await db.chatVisitor.create({
      data: {
        fullName: input.name,
        phone: input.phone,
        email: input.email ?? null,
        locale: input.locale,
        // What the form showed, not what this server would show: a form that
        // did not say "this chat" must not count as agreement to save it.
        consentVersion:
          input.consentVersion === CHAT_CONSENT_VERSION ? CHAT_CONSENT_VERSION : "unversioned",
        consentedAt: new Date(now()),
        sessions: { create: { tokenHash: hashChatToken(token), expiresAt } },
      },
      select: { id: true },
    });

    // Housekeeping on a rare, already rate-limited path. Failure here must not
    // undo a registration.
    if (previousToken) {
      await db.chatSession
        .deleteMany({ where: { tokenHash: hashChatToken(previousToken) } })
        .catch(() => {});
    }
    await retention?.purgeIfDue();

    return { token, expiresAt };
  };

  /**
   * One indexed lookup; visitor details are never loaded. With
   * `recordActivity`, a stale "last activity" is also brought up to date.
   */
  const find = async (
    token: string,
    options: { recordActivity?: boolean } = {},
  ): Promise<ChatSessionInfo | null> => {
    const tokenHash = hashChatToken(token);
    const session = await db.chatSession.findUnique({
      where: { tokenHash },
      select: {
        expiresAt: true,
        lastSeenAt: true,
        state: true,
        visitor: { select: { consentVersion: true } },
      },
    });
    const currentTime = now();

    if (!session || session.expiresAt.getTime() <= currentTime) {
      return null;
    }

    if (
      options.recordActivity &&
      currentTime - session.lastSeenAt.getTime() >= ACTIVITY_INTERVAL_MS
    ) {
      const seenAt = new Date(currentTime);

      // Bookkeeping only: never a reason to refuse the question.
      await db.chatSession
        .update({
          where: { tokenHash },
          data: { lastSeenAt: seenAt, visitor: { update: { lastActivityAt: seenAt } } },
          select: { id: true },
        })
        .catch(() => console.error("[chat-session] activity update failed"));
    }

    const consented = session.visitor.consentVersion === CHAT_CONSENT_VERSION;

    return {
      expiresAt: session.expiresAt,
      consented,
      state: consented ? session.state : null,
    };
  };

  /**
   * History and preferences live on the session row, so they end with it. The
   * write only succeeds if the row still holds what was just read; otherwise
   * another request got there first and the turn is added to its result.
   */
  const saveState = async (token: string, base: unknown, next: ChatState) => {
    const tokenHash = hashChatToken(token);

    for (let attempt = 0; attempt < SAVE_ATTEMPTS; attempt += 1) {
      const row = await db.chatSession.findUnique({
        where: { tokenHash },
        select: { state: true },
      });

      // Signed out while the answer was being written.
      if (!row) return;

      const { count } = await db.chatSession.updateMany({
        where: {
          tokenHash,
          state: { equals: row.state === null ? Prisma.DbNull : row.state },
        },
        data: { state: applyTurn(row.state, base, next) },
      });

      if (count > 0) return;
    }

    throw new Error("chat history kept changing");
  };

  /** Anything stored before this agreement is dropped, not adopted. */
  const grantConsent = async (token: string) => {
    await db.chatSession.update({
      where: { tokenHash: hashChatToken(token) },
      data: {
        state: Prisma.DbNull,
        visitor: {
          update: { consentVersion: CHAT_CONSENT_VERSION, consentedAt: new Date(now()) },
        },
      },
      select: { id: true },
    });
  };

  const end = async (token: string) => {
    await db.chatSession.deleteMany({ where: { tokenHash: hashChatToken(token) } });
  };

  return { register, find, end, saveState, grantConsent };
};

export type ChatSessionService = ReturnType<typeof createChatSessionService>;

export const chatSessionService = createChatSessionService(prisma, Date.now, chatRetention);
