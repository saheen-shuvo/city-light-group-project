import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { ASSISTANT_NAME } from "./chat.prompt";
import { type ChatService, chatService } from "./chat.service";
import type { TChatPayload } from "./chat.validation";

export const createChatController = (service: ChatService) => {
  const chat = catchAsync(async (req: Request, res: Response) => {
    const payload = req.body as TChatPayload;

    const result = await service.answer({
      message: payload.message,
      locale: payload.locale,
      history: payload.history,
    });

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Chat answer generated successfully",
      data: {
        // `model` stays internal: the browser never learns which engine answers.
        answer: result.answer,
        language: result.language,
        fallback: result.fallback,
        sources: result.sources,
        assistant: ASSISTANT_NAME,
      },
    });
  });

  return { chat };
};

export const chatController = createChatController(chatService);
