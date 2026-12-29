import type { CookieOptions, Request, Response } from "express";
import httpStatus from "http-status";
import config from "../../config";
import { AppError } from "../../utils/AppError";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { type ChatState, readState } from "./chat.memory";
import { CHAT_SESSION_TTL_MS, type ChatSessionService } from "./chat.session.service";
import type { TRegisterChatVisitorPayload } from "./chat.session.validation";

export const CHAT_SESSION_COOKIE = "chat_session";

/**
 * The browser reaches the API through the web app's /api rewrite, so this is a
 * first-party cookie and Lax is enough. It is only sent to the chat endpoints.
 */
const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: config.node_env === "production",
  sameSite: "lax",
  path: "/api/chat",
};

export const readChatToken = (req: Request): string | undefined => {
  const value = (req.cookies as Record<string, unknown> | undefined)?.[CHAT_SESSION_COOKIE];

  return typeof value === "string" && value.length > 0 && value.length <= 100 ? value : undefined;
};

/**
 * Database errors can quote the query, contact details included, so only the
 * error's name and code are ever logged.
 */
export const withoutDetails = async <T>(work: () => Promise<T>): Promise<T> => {
  try {
    return await work();
  } catch (error) {
    // Our own errors (e.g. "not found") carry no visitor data.
    if (error instanceof AppError) {
      throw error;
    }

    const { name, code } = error as { name?: string; code?: string };
    console.error("[chat-session] database error", { name, code });
    throw new AppError(httpStatus.INTERNAL_SERVER_ERROR, "Something went wrong");
  }
};

/** What the chat handler needs from a signed-in browser. */
export type ActiveChatSession = {
  /** False until the visitor agrees to have this conversation saved. */
  persist: boolean;
  state: unknown;
  save: (state: ChatState) => Promise<void>;
};

export const createChatSessionController = (sessions: ChatSessionService) => {
  const findCurrent = async (req: Request, options?: { recordActivity: boolean }) => {
    const token = readChatToken(req);

    return token ? withoutDetails(() => sessions.find(token, options)) : null;
  };

  const register = catchAsync(async (req: Request, res: Response) => {
    // A cross-site HTML form cannot send JSON.
    if (!req.is("application/json")) {
      throw new AppError(
        httpStatus.UNSUPPORTED_MEDIA_TYPE,
        "Content-Type must be application/json",
      );
    }

    const { token, expiresAt } = await withoutDetails(() =>
      sessions.register(req.body as TRegisterChatVisitorPayload, readChatToken(req)),
    );

    res.cookie(CHAT_SESSION_COOKIE, token, { ...cookieOptions, maxAge: CHAT_SESSION_TTL_MS });
    sendResponse(res, {
      success: true,
      statusCode: httpStatus.CREATED,
      message: "Chat session started",
      data: { expiresAt },
    });
  });

  // "Not registered" is a normal answer here, not an error.
  const status = catchAsync(async (req: Request, res: Response) => {
    const session = await findCurrent(req);

    res.setHeader("Cache-Control", "no-store");
    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Chat session status",
      data: { active: Boolean(session), expiresAt: session?.expiresAt ?? null },
    });
  });

  const end = catchAsync(async (req: Request, res: Response) => {
    const token = readChatToken(req);

    if (token) {
      await withoutDetails(() => sessions.end(token));
    }

    res.clearCookie(CHAT_SESSION_COOKIE, cookieOptions);
    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Chat session ended",
      data: null,
    });
  });

  const requireSession = catchAsync(async (req: Request, res: Response, next) => {
    const session = await findCurrent(req, { recordActivity: true });
    const token = readChatToken(req);

    if (!session || !token) {
      throw new AppError(httpStatus.UNAUTHORIZED, "Please register to start chatting");
    }

    res.locals.chatSession = {
      persist: session.consented,
      state: session.state ?? null,
      // Losing a turn of history must never lose the answer.
      save: (state) =>
        sessions
          .saveState(token, session.state ?? null, state)
          .catch(() => console.error("[chat-session] history save failed")),
    } satisfies ActiveChatSession;
    next();
  });

  // Only this browser's own conversation, already stripped of contact details.
  const history = catchAsync(async (_req: Request, res: Response) => {
    const { persist, state } = res.locals.chatSession as ActiveChatSession;

    res.setHeader("Cache-Control", "no-store");
    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Chat history",
      data: { messages: readState(state).messages, consentRequired: !persist },
    });
  });

  const consent = catchAsync(async (req: Request, res: Response) => {
    // requireSession has already checked the token.
    await withoutDetails(() => sessions.grantConsent(readChatToken(req) as string));

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Chat history will be saved",
      data: null,
    });
  });

  return { register, status, end, requireSession, history, consent };
};
