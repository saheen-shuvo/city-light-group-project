import { Router } from "express";
import config from "../../config";
import { createRateLimiter, rateLimitMiddleware } from "../../middleware/rateLimit";
import { validateRequest } from "../../middleware/validateRequest";
import { createAssistantController } from "./assistant.controller";
import { type AssistantService, assistantService } from "./assistant.service";
import { AssistantValidation } from "./assistant.validation";

export type AssistantRouterOptions = {
  service?: AssistantService;
  /** Requests allowed per IP inside one window. */
  limit?: number;
  windowMs?: number;
};

export const createAssistantRouter = (options: AssistantRouterOptions = {}) => {
  const router = Router();
  const controller = createAssistantController(options.service ?? assistantService);
  const limiter = createRateLimiter({
    limit: options.limit ?? config.chat_rate_limit,
    windowMs: options.windowMs ?? config.chat_rate_window_ms,
  });

  router.post(
    "/ask",
    rateLimitMiddleware(limiter),
    validateRequest(AssistantValidation.AskAssistantZodSchema),
    controller.ask,
  );

  return router;
};

export const AssistantRoutes = createAssistantRouter();
