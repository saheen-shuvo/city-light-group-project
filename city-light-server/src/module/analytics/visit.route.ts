import { createHash, timingSafeEqual } from "node:crypto";
import { type RequestHandler, Router } from "express";
import httpStatus from "http-status";
import { Role } from "../../../prisma/generated/prisma/enums";
import config from "../../config";
import { auth } from "../../middleware/checkAuth";
import { AppError } from "../../utils/AppError";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { type AnalyticsService, analyticsService } from "./analytics.service";

const digest = (value: string) => createHash("sha256").update(value).digest();
const MIN_KEY_LENGTH = 32;

/**
 * Adds one anonymous site visit. Only the web app may call this: it sees the
 * visitor's real address and filters repeats and bots before asking.
 */
export const createVisitRouter = (
  service: Pick<AnalyticsService, "recordVisit"> = analyticsService,
  key: string | undefined = config.visits_key,
) => {
  const router = Router();

  router.post(
    "/",
    catchAsync(async (req, res) => {
      const given = req.get("x-visits-key") ?? "";

      if (!key || key.length < MIN_KEY_LENGTH || !timingSafeEqual(digest(given), digest(key))) {
        throw new AppError(httpStatus.FORBIDDEN, "Visit not accepted");
      }

      await service.recordVisit();
      res.status(httpStatus.NO_CONTENT).end();
    }),
  );

  return router;
};

export const createAdminVisitRouter = (
  service: Pick<AnalyticsService, "visits"> = analyticsService,
  authenticate: RequestHandler = auth(Role.ADMIN, Role.SUPER_ADMIN),
) => {
  const router = Router();

  router.get(
    "/",
    authenticate,
    catchAsync(async (_req, res) => {
      sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Visit stats retrieved successfully",
        data: await service.visits(),
      });
    }),
  );

  return router;
};
