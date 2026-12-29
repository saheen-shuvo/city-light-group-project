import type { Request, Response } from "express";
import httpStatus from "http-status";
import config from "../../config";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { assistantService } from "../assistant/assistant.service";
import { readChatToken, withoutDetails } from "../chat/chat.session.controller";
import { hashChatToken } from "../chat/chat.session.service";
import type { LeadService } from "./lead.service";
import type { TCreateLeadPayload } from "./lead.validation";

/** The request is recorded. Nothing about it is promised. */
export const confirmation = (payload: Pick<TCreateLeadPayload, "type" | "locale">) => {
  const visit = payload.type === "SITE_VISIT";

  if (payload.locale === "bn") {
    return `ধন্যবাদ, আপনার অনুরোধ পেয়েছি। আমাদের টিম আপনার সাথে যোগাযোগ করবে।${visit ? " এটি এখনো নিশ্চিত বুকিং নয়; টিম আপনার সাথে সময় ঠিক করবে।" : ""}`;
  }

  return `Thank you, we have your request. Our team will contact you.${visit ? " This is not a confirmed booking yet; the team will arrange a time with you." : ""}`;
};

export const createLeadController = (service: Pick<LeadService, "submit">) => {
  const create = catchAsync(async (req: Request, res: Response) => {
    const payload = req.body as TCreateLeadPayload;

    // requireSession has already checked the token.
    await withoutDetails(() =>
      service.submit(hashChatToken(readChatToken(req) as string), payload),
    );
    // The office number is a courtesy; its lookup must not undo a saved lead.
    const company = await assistantService.company().catch(() => null);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.CREATED,
      message: "Request received",
      data: {
        confirmation: confirmation(payload),
        phone: company?.phones[0] ?? config.chat_fallback_phone,
      },
    });
  });

  return { create };
};
