import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import type {
  LandInquiryService,
  TAdminLandInquiryQuery,
  TCreateLandInquiryPayload,
  TUpdateLandInquiryStatusPayload,
} from "./land-inquiry.interface";

export const createLandInquiryController = (service: LandInquiryService) => {
  const create = catchAsync(async (req: Request, res: Response) => {
    const result = await service.create(req.body as TCreateLandInquiryPayload);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.CREATED,
      message: "Land inquiry submitted successfully",
      data: { id: result.id },
    });
  });

  const getAll = catchAsync(async (_req: Request, res: Response) => {
    const result = await service.getAll(res.locals.validatedQuery as TAdminLandInquiryQuery);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Land inquiries retrieved successfully",
      data: result.inquiries,
      meta: result.meta,
    });
  });

  const getById = catchAsync(async (req: Request, res: Response) => {
    const result = await service.getById(req.params.id as string);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Land inquiry retrieved successfully",
      data: result,
    });
  });

  const updateStatus = catchAsync(async (req: Request, res: Response) => {
    const result = await service.updateStatus(
      req.params.id as string,
      req.body as TUpdateLandInquiryStatusPayload,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Land inquiry status updated successfully",
      data: result,
    });
  });

  return { create, getAll, getById, updateStatus };
};
