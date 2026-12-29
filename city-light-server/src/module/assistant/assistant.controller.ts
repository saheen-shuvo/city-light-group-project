import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import type { TAskAssistantPayload } from "./assistant.validation";
import type { AssistantService } from "./assistant.service";

/**
 * Public endpoint: takes a visitor's question and returns the matching
 * database facts (properties, counts, people, company profile) for the answer
 * layer. No authentication: the payload is public data only.
 */
export const createAssistantController = (service: AssistantService) => {
  const ask = catchAsync(async (req: Request, res: Response) => {
    const { question } = req.body as TAskAssistantPayload;

    const result = await service.ask(question);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Assistant context retrieved successfully",
      data: result,
    });
  });

  return { ask };
};
