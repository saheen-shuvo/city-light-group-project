import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { publicConstructionStatusService } from "./construction-status.service";

type TPublicConstructionStatusService = typeof publicConstructionStatusService;

export const createConstructionStatusController = (
  service: TPublicConstructionStatusService = publicConstructionStatusService,
) => ({
  getAll: catchAsync(async (_req: Request, res: Response) => {
    const result = await service.getAllPublicConstructionStatusesFromDB();

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Construction statuses retrieved successfully",
      data: result,
    });
  }),

  getBySlug: catchAsync(async (req: Request, res: Response) => {
    const slug = String(req.params.slug ?? "").trim();
    const result = await service.getPublicConstructionStatusBySlugFromDB(slug);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Construction status retrieved successfully",
      data: result,
    });
  }),
});

export const constructionStatusController = createConstructionStatusController();
