import type { Request, Response } from "express";
import httpStatus from "http-status";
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

export const propertyController = {
	getAllProperties,
};
