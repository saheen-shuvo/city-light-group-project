import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { adminConstructionStatusService } from "./construction-status.admin.service";
import type { TAdminConstructionStatusQuery } from "./construction-status.interface";

type TAdminConstructionStatusService = typeof adminConstructionStatusService;

export const createAdminConstructionStatusController = (
  service: TAdminConstructionStatusService = adminConstructionStatusService,
) => ({
  getAll: catchAsync(async (req: Request, res: Response) => {
    const result = await service.getAllConstructionStatusesFromDB(
      req.query as unknown as TAdminConstructionStatusQuery,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Construction statuses retrieved successfully",
      data: result.constructionStatuses,
      meta: result.meta,
    });
  }),

  getById: catchAsync(async (req: Request, res: Response) => {
    const result = await service.getConstructionStatusByIdFromDB(req.params.id as string);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Construction status retrieved successfully",
      data: result,
    });
  }),

  getOptions: catchAsync(async (_req: Request, res: Response) => {
    const result = await service.getConstructionStatusOptionsFromDB();

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Construction status options retrieved successfully",
      data: result,
    });
  }),

  create: catchAsync(async (req: Request, res: Response) => {
    const result = await service.createConstructionStatusInDB(req.body);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.CREATED,
      message: "Construction status created successfully",
      data: result,
    });
  }),

  update: catchAsync(async (req: Request, res: Response) => {
    const result = await service.updateConstructionStatusFromDB(req.params.id as string, req.body);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Construction status updated successfully",
      data: result,
    });
  }),

  remove: catchAsync(async (req: Request, res: Response) => {
    const result = await service.deleteConstructionStatusFromDB(req.params.id as string);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Construction status deleted successfully",
      data: result,
    });
  }),
});

export const adminConstructionStatusController = createAdminConstructionStatusController();
