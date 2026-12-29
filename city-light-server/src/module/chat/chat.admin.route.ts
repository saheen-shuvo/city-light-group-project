import { type RequestHandler, type Response, Router } from "express";
import httpStatus from "http-status";
import { Role } from "../../../prisma/generated/prisma/enums";
import { auth } from "../../middleware/checkAuth";
import { requireJson } from "../../middleware/requireJson";
import { validateParams, validateQuery, validateRequest } from "../../middleware/validateRequest";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { type AnalyticsService, analyticsService } from "../analytics/analytics.service";
import { type ChatAdminService, chatAdminService } from "./chat.admin.service";
import {
  AnalyticsQueryZodSchema,
  ChatVisitorIdZodSchema,
  SearchChatVisitorsZodSchema,
  type TAnalyticsQuery,
  type TSearchChatVisitorsPayload,
} from "./chat.admin.validation";
import { withoutDetails } from "./chat.session.controller";

type AdminChatRouterOptions = {
  service?: ChatAdminService;
  authenticate?: RequestHandler;
  analytics?: Pick<AnalyticsService, "summary">;
};

const send = (
  res: Response,
  message: string,
  data: unknown,
  meta?: Parameters<typeof sendResponse>[1]["meta"],
) => sendResponse(res, { success: true, statusCode: httpStatus.OK, message, data, meta });

export const createAdminChatRouter = (options: AdminChatRouterOptions = {}) => {
  const router = Router();
  const service = options.service ?? chatAdminService;

  router.use(options.authenticate ?? auth(Role.ADMIN, Role.SUPER_ADMIN), requireJson);
  // Visitor contact details must not sit in any cache.
  router.use((_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });

  router.get(
    "/overview",
    catchAsync(async (_req, res) => {
      send(res, "Chat overview retrieved", await withoutDetails(() => service.overview()));
    }),
  );

  router.get(
    "/analytics",
    validateQuery(AnalyticsQueryZodSchema),
    catchAsync(async (_req, res) => {
      const analytics = options.analytics ?? analyticsService;
      const summary = await withoutDetails(() =>
        analytics.summary(res.locals.validatedQuery as TAnalyticsQuery),
      );

      send(res, "Analytics retrieved", summary);
    }),
  );

  // POST, so that a searched name or phone number never appears in a URL log.
  router.post(
    "/visitors/search",
    validateRequest(SearchChatVisitorsZodSchema),
    catchAsync(async (req, res) => {
      const { visitors, meta } = await withoutDetails(() =>
        service.search(req.body as TSearchChatVisitorsPayload),
      );

      send(res, "Visitors retrieved", visitors, meta);
    }),
  );

  router.delete(
    "/visitors/:id",
    validateParams(ChatVisitorIdZodSchema),
    catchAsync(async (req, res) => {
      await withoutDetails(() => service.remove(req.params.id as string));
      send(res, "Visitor deleted", null);
    }),
  );

  router.post(
    "/cleanup",
    catchAsync(async (_req, res) => {
      send(res, "Cleanup finished", await withoutDetails(() => service.cleanup()));
    }),
  );

  return router;
};

export const AdminChatRoutes = createAdminChatRouter();
