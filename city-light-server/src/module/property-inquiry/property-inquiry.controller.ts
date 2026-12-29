import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import type { PropertyInquiryService } from "./property-inquiry.interface";
import type {
  TCreatePropertyInquiryPayload,
  TListPropertyInquiriesQuery,
  TUpdatePropertyInquiryStatusPayload,
} from "./property-inquiry.validation";

export const createPropertyInquiryController = (service: PropertyInquiryService) => {
  const create = catchAsync(async (req: Request, res: Response) => {
    const result = await service.create(req.body as TCreatePropertyInquiryPayload);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.CREATED,
      message: "Property inquiry submitted successfully",
      data: { id: result.id },
    });
  });

  const getAll = catchAsync(async (_req: Request, res: Response) => {
    const result = await service.getAll(res.locals.validatedQuery as TListPropertyInquiriesQuery);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Property inquiries retrieved successfully",
      data: result.inquiries,
      meta: result.meta,
    });
  });

  const getById = catchAsync(async (req: Request, res: Response) => {
    const result = await service.getById(req.params.id as string);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Property inquiry retrieved successfully",
      data: result,
    });
  });

  const updateStatus = catchAsync(async (req: Request, res: Response) => {
    const result = await service.updateStatus(
      req.params.id as string,
      req.body as TUpdatePropertyInquiryStatusPayload,
    );

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Property inquiry status updated successfully",
      data: result,
    });
  });

  return { create, getAll, getById, updateStatus };
};
