import type { Request, Response } from "express";
import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import type { TAdminPropertyQuery, TAdminReviewQuery } from "./admin.interface";
import { adminService } from "./admin.service";

const getAllProperties = catchAsync(async (req: Request, res: Response) => {
  const result = await adminService.getAllPropertiesFromDB(
    req.query as unknown as TAdminPropertyQuery,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Properties retrieved successfully",
    data: result.properties,
    meta: result.meta,
  });
});

const getPropertyBySlug = catchAsync(async (req: Request, res: Response) => {
  const result = await adminService.getPropertyBySlugFromDB(req.params.slug as string);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Property retrieved successfully",
    data: result,
  });
});

const createProperty = catchAsync(async (req: Request, res: Response) => {
  const result = await adminService.createPropertyIntoDB(req.body);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "Property created successfully",
    data: result,
  });
});

const updateProperty = catchAsync(async (req: Request, res: Response) => {
  const result = await adminService.updatePropertyFromDB(req.params.slug as string, req.body);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Property updated successfully",
    data: result,
  });
});

const deleteProperty = catchAsync(async (req: Request, res: Response) => {
  const result = await adminService.deletePropertyFromDB(req.params.slug as string);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Property deleted successfully",
    data: result,
  });
});

const getCategories = catchAsync(async (_req: Request, res: Response) => {
  const result = await adminService.getAllCategoriesFromDB();

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Categories retrieved successfully",
    data: result,
  });
});

const getLocations = catchAsync(async (_req: Request, res: Response) => {
  const result = await adminService.getAllLocationsFromDB();

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Locations retrieved successfully",
    data: result,
  });
});

const createLocation = catchAsync(async (req: Request, res: Response) => {
  const result = await adminService.createLocationIntoDB(req.body);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "Location created successfully",
    data: result,
  });
});

const getAmenities = catchAsync(async (_req: Request, res: Response) => {
  const result = await adminService.getAllAmenitiesFromDB();

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Amenities retrieved successfully",
    data: result,
  });
});

const getAllReviews = catchAsync(async (req: Request, res: Response) => {
  const result = await adminService.getAllReviewsFromDB(
    req.query as unknown as TAdminReviewQuery,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Reviews retrieved successfully",
    data: result.reviews,
    meta: result.meta,
  });
});

const createReview = catchAsync(async (req: Request, res: Response) => {
  const result = await adminService.createReviewIntoDB(req.body);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "Review created successfully",
    data: result,
  });
});

const deleteReview = catchAsync(async (req: Request, res: Response) => {
  const id = (req.params.id as string | undefined)?.trim();

  if (!id) {
    throw new AppError(httpStatus.BAD_REQUEST, "Review id is required");
  }

  const result = await adminService.deleteReviewFromDB(id);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Review deleted successfully",
    data: result,
  });
});

export const adminController = {
  getAllProperties,
  getPropertyBySlug,
  createProperty,
  updateProperty,
  deleteProperty,
  getCategories,
  getLocations,
  createLocation,
  getAmenities,
  getAllReviews,
  createReview,
  deleteReview,
};
