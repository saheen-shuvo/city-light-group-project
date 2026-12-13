import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import type { TAdminPropertyQuery } from "./admin.interface";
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

export const adminController = {
	getAllProperties,
};
