import { type Request, Router } from "express";
import config from "../../config";
import { clientKey, createRateLimiter, rateLimitMiddleware } from "../../middleware/rateLimit";
import { requireJson } from "../../middleware/requireJson";
import { validateRequest } from "../../middleware/validateRequest";
import { type AnalyticsService, analyticsService } from "../analytics/analytics.service";
import { createChatController } from "./chat.controller";
import { conversationService } from "./chat.conversation";
import type { ChatService } from "./chat.service";
import { createLeadController } from "../lead/lead.controller";
import { type LeadService, leadService } from "../lead/lead.service";
import { CreateLeadZodSchema } from "../lead/lead.validation";
import { createChatSessionController, readChatToken } from "./chat.session.controller";
import { type ChatSessionService, chatSessionService, hashChatToken } from "./chat.session.service";
import { ChatConsentZodSchema, RegisterChatVisitorZodSchema } from "./chat.session.validation";
import { ChatValidation } from "./chat.validation";

export type ChatRouterOptions = {
  service?: ChatService;
  /** Requests allowed per IP inside one window. */
  limit?: number;
  windowMs?: number;
  sessions?: ChatSessionService;
  /** Whether a question needs a registered browser session. */
  requireSession?: boolean;
  leads?: Pick<LeadService, "submit">;
  /** Left out in tests, which have no database to total into. */
  analytics?: Pick<AnalyticsService, "recordAnswer">;
  /** Registrations allowed per IP inside one window. */
  registerLimit?: number;
};

/** Many visitors can share one address; this many times the limit covers them. */
const SHARED_ADDRESS_FACTOR = 10;

const browserKey = (req: Request) => {
  const token = readChatToken(req);

  return token ? hashChatToken(token) : clientKey(req);
};

/**
 * Limits each registered browser on its own. The cookie is not checked yet, so
 * a wider limit on the address stops made-up ones from getting around it.
 */
const limitPerBrowser = (limit: number, windowMs: number) => {
  const address = createRateLimiter({ limit: limit * SHARED_ADDRESS_FACTOR, windowMs });
  const browser = createRateLimiter({ limit, windowMs });

  return [rateLimitMiddleware(address), rateLimitMiddleware(browser, browserKey)];
};

export const createChatRouter = (options: ChatRouterOptions = {}) => {
  const router = Router();
  const controller = createChatController(
    options.service ?? conversationService,
    options.analytics,
  );
  const session = createChatSessionController(options.sessions ?? chatSessionService);
  const windowMs = options.windowMs ?? config.chat_rate_window_ms;
  const limiter = limitPerBrowser(options.limit ?? config.chat_rate_limit, windowMs);
  const registerLimiter = createRateLimiter({
    limit: options.registerLimit ?? config.chat_register_rate_limit,
    windowMs,
  });
  // Status and sign-out are cheap, but still one query each.
  const sessionLimiter = limitPerBrowser(30, windowMs);
  const leads = createLeadController(options.leads ?? leadService);
  const leadLimiter = limitPerBrowser(5, windowMs);
  const gate =
    (options.requireSession ?? config.chat_require_session) ? [session.requireSession] : [];

  router.post(
    "/session",
    rateLimitMiddleware(registerLimiter),
    validateRequest(RegisterChatVisitorZodSchema),
    session.register,
  );
  router.post(
    "/session/consent",
    requireJson,
    ...sessionLimiter,
    session.requireSession,
    validateRequest(ChatConsentZodSchema),
    session.consent,
  );
  // Needs a registration even where chatting does not: it supplies the contact.
  router.post(
    "/leads",
    requireJson,
    ...leadLimiter,
    session.requireSession,
    validateRequest(CreateLeadZodSchema),
    leads.create,
  );
  router.get("/session", ...sessionLimiter, session.status);
  router.delete("/session", ...sessionLimiter, session.end);
  router.get("/history", ...sessionLimiter, session.requireSession, session.history);

  router.post(
    "/",
    // A forged cross-site form cannot send JSON, so it can never write history.
    requireJson,
    // The limit is applied before validation so a flood cannot use up
    // validation work, and before the upstream model call.
    ...limiter,
    ...gate,
    validateRequest(ChatValidation.ChatZodSchema),
    controller.chat,
  );

  return router;
};

export const ChatRoutes = createChatRouter({ analytics: analyticsService });
