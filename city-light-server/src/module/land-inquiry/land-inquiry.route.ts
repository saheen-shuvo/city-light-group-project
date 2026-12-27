import { Router, type RequestHandler } from "express";
import { Role } from "../../../prisma/generated/prisma/enums";
import config from "../../config";
import { auth } from "../../middleware/checkAuth";
import { createRateLimiter, rateLimitMiddleware } from "../../middleware/rateLimit";
import { validateParams, validateQuery, validateRequest } from "../../middleware/validateRequest";
import { createLandInquiryController } from "./land-inquiry.controller";
import type { LandInquiryService } from "./land-inquiry.interface";
import { landInquiryService } from "./land-inquiry.service";
import {
  CreateLandInquiryZodSchema,
  LandInquiryIdZodSchema,
  ListLandInquiriesZodSchema,
  UpdateLandInquiryStatusZodSchema,
} from "./land-inquiry.validation";

type LandInquiryRouterOptions = {
  service?: LandInquiryService;
  limit?: number;
  windowMs?: number;
};

type AdminLandInquiryRouterOptions = {
  service?: LandInquiryService;
  authenticate?: RequestHandler;
};

export const createLandInquiryRouter = (options: LandInquiryRouterOptions = {}) => {
  const router = Router();
  const controller = createLandInquiryController(options.service ?? landInquiryService);
  const limiter = createRateLimiter({
    limit: options.limit ?? config.land_inquiry_rate_limit,
    windowMs: options.windowMs ?? config.land_inquiry_rate_window_ms,
  });

  router.post(
    "/",
    rateLimitMiddleware(limiter),
    validateRequest(CreateLandInquiryZodSchema),
    controller.create,
  );

  return router;
};

export const createAdminLandInquiryRouter = (options: AdminLandInquiryRouterOptions = {}) => {
  const router = Router();
  const controller = createLandInquiryController(options.service ?? landInquiryService);

  router.use(options.authenticate ?? auth(Role.ADMIN, Role.SUPER_ADMIN));
  router.get("/", validateQuery(ListLandInquiriesZodSchema), controller.getAll);
  router.get("/:id", validateParams(LandInquiryIdZodSchema), controller.getById);
  router.patch(
    "/:id/status",
    validateParams(LandInquiryIdZodSchema),
    validateRequest(UpdateLandInquiryStatusZodSchema),
    controller.updateStatus,
  );

  return router;
};

export const LandInquiryRoutes = createLandInquiryRouter();
export const AdminLandInquiryRoutes = createAdminLandInquiryRouter();
