import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import type { TAskAssistantPayload } from "./assistant.validation";
import { assistantService } from "./assistant.service";

/**
 * Public endpoint: takes a visitor's question and returns the matching
 * database facts (properties, counts, people, company profile) for the answer
 * layer. No authentication: the payload is public data only.
 */
const ask = catchAsync(async (req: Request, res: Response) => {
  const { question } = req.body as TAskAssistantPayload;

  const result = await assistantService.ask(question);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Assistant context retrieved successfully",
    data: result,
  });
});

export const assistantController = {
  ask,
};
