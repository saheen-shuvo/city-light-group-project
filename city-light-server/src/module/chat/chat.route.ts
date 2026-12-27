import { Router } from "express";
import config from "../../config";
import { createRateLimiter, rateLimitMiddleware } from "../../middleware/rateLimit";
import { validateRequest } from "../../middleware/validateRequest";
import { createChatController } from "./chat.controller";
import { type ChatService, chatService } from "./chat.service";
import { ChatValidation } from "./chat.validation";

export type ChatRouterOptions = {
  service?: ChatService;
  /** Requests allowed per IP inside one window. */
  limit?: number;
  windowMs?: number;
};

export const createChatRouter = (options: ChatRouterOptions = {}) => {
  const router = Router();
  const controller = createChatController(options.service ?? chatService);
  const limiter = createRateLimiter({
    limit: options.limit ?? config.chat_rate_limit,
    windowMs: options.windowMs ?? config.chat_rate_window_ms,
  });

  router.post(
    "/",
    // Per-IP limit is applied before validation so a flood cannot use up
    // validation work, and before the upstream model call.
    rateLimitMiddleware(limiter),
    validateRequest(ChatValidation.ChatZodSchema),
    controller.chat,
  );

  return router;
};

export const ChatRoutes = createChatRouter();
