import type { Request, Response } from "express";
import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import type { TPropertyQuery } from "./property.interface";
import { propertyService } from "./property.service";

const getAllProperties = catchAsync(async (req: Request, res: Response) => {
  const result = await propertyService.getAllPropertiesFromDB(
    req.query as unknown as TPropertyQuery,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Properties retrieved successfully",
    data: result.properties,
    meta: result.meta,
  });
});

const getPropertyFilterOptions = catchAsync(async (_req: Request, res: Response) => {
  const result = await propertyService.getPropertyFilterOptionsFromDB();

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Property filter options retrieved successfully",
    data: result,
  });
});

const getPropertyBySlug = catchAsync(async (req: Request, res: Response) => {
  const slug = (req.params.slug as string).trim();

  if (!slug) {
    throw new AppError(httpStatus.BAD_REQUEST, "Property slug is required");
  }

  const result = await propertyService.getPropertyBySlugFromDB(slug);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Property retrieved successfully",
    data: result,
  });
});

export const propertyController = {
  getAllProperties,
  getPropertyFilterOptions,
  getPropertyBySlug,
};
