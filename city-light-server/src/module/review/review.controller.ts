import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import type { TReviewQuery } from "./review.interface";
import { reviewService } from "./review.service";

const getAllReviews = catchAsync(async (req: Request, res: Response) => {
  const result = await reviewService.getAllReviewsFromDB(
    req.query as unknown as TReviewQuery,
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Reviews retrieved successfully",
    data: result.reviews,
    meta: result.meta,
  });
});

export const reviewController = {
  getAllReviews,
};
