import { Router, type RequestHandler } from "express";
import { Role } from "../../../prisma/generated/prisma/enums";
import config from "../../config";
import { auth } from "../../middleware/checkAuth";
import { createRateLimiter, rateLimitMiddleware } from "../../middleware/rateLimit";
import { validateParams, validateQuery, validateRequest } from "../../middleware/validateRequest";
import { createPropertyInquiryController } from "./property-inquiry.controller";
import type { PropertyInquiryService } from "./property-inquiry.interface";
import { propertyInquiryService } from "./property-inquiry.service";
import {
  CreatePropertyInquiryZodSchema,
  PropertyInquiryIdZodSchema,
  ListPropertyInquiriesZodSchema,
  UpdatePropertyInquiryStatusZodSchema,
} from "./property-inquiry.validation";

type PropertyInquiryRouterOptions = {
  service?: PropertyInquiryService;
  limit?: number;
  windowMs?: number;
};

type AdminPropertyInquiryRouterOptions = {
  service?: PropertyInquiryService;
  authenticate?: RequestHandler;
};

export const createPropertyInquiryRouter = (options: PropertyInquiryRouterOptions = {}) => {
  const router = Router();
  const controller = createPropertyInquiryController(options.service ?? propertyInquiryService);
  const limiter = createRateLimiter({
    limit: options.limit ?? config.property_inquiry_rate_limit,
    windowMs: options.windowMs ?? config.property_inquiry_rate_window_ms,
  });

  router.post(
    "/",
    rateLimitMiddleware(limiter),
    validateRequest(CreatePropertyInquiryZodSchema),
    controller.create,
  );

  return router;
};

export const createAdminPropertyInquiryRouter = (options: AdminPropertyInquiryRouterOptions = {}) => {
  const router = Router();
  const controller = createPropertyInquiryController(options.service ?? propertyInquiryService);

  router.use(options.authenticate ?? auth(Role.ADMIN, Role.SUPER_ADMIN));
  router.get("/", validateQuery(ListPropertyInquiriesZodSchema), controller.getAll);
  router.get("/:id", validateParams(PropertyInquiryIdZodSchema), controller.getById);
  router.patch(
    "/:id/status",
    validateParams(PropertyInquiryIdZodSchema),
    validateRequest(UpdatePropertyInquiryStatusZodSchema),
    controller.updateStatus,
  );

  return router;
};

export const PropertyInquiryRoutes = createPropertyInquiryRouter();
export const AdminPropertyInquiryRoutes = createAdminPropertyInquiryRouter();
