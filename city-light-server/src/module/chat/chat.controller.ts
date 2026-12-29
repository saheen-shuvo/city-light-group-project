import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { historySigner } from "./chat.history";
import type { ChatState } from "./chat.memory";
import { ASSISTANT_NAME } from "./chat.prompt";
import { conversationService } from "./chat.conversation";
import type { ChatService } from "./chat.service";
import type { AnalyticsService } from "../analytics/analytics.service";
import { readState } from "./chat.memory";
import { redactContacts } from "./chat.redact";
import type { ActiveChatSession } from "./chat.session.controller";
import type { TChatPayload } from "./chat.validation";

export const createChatController = (
  service: ChatService,
  analytics?: Pick<AnalyticsService, "recordAnswer">,
) => {
  const chat = catchAsync(async (req: Request, res: Response) => {
    const payload = req.body as TChatPayload;

    const session = res.locals.chatSession as ActiveChatSession | undefined;

    // Without agreement to save, the conversation stays in the browser.
    const saved = session?.persist ? session : undefined;

    const startedAt = performance.now();
    const result = await service.answer({
      message: payload.message,
      locale: payload.locale,
      projectSlug: payload.projectSlug,
      // With a session, the server's own stored history is used instead.
      history: saved ? [] : historySigner.filter(payload.history ?? []),
      ...(saved ? { state: saved.state } : {}),
    });

    // Independent writes, so the visitor waits for the slower one, not for both.
    const writes: Promise<void>[] = [];

    if (saved && result.state) {
      writes.push(saved.save(result.state as ChatState));
    }

    if (analytics) {
      const earlier = saved ? readState(saved.state).messages : (payload.history ?? []);
      // Asked already in this conversation: not another person asking.
      const repeated = earlier.some((turn) => turn.content === redactContacts(payload.message));

      writes.push(
        analytics.recordAnswer({
          started: earlier.length === 0,
          fallback: result.fallback,
          unanswered: Boolean(result.unanswered),
          aiCalls: result.aiCalls ?? 0,
          responseMs: performance.now() - startedAt,
          locations: result.about?.locations ?? [],
          ...(result.about?.project ? { project: result.about.project } : {}),
          // Wording is only considered when the visitor agreed to it being kept.
          ...(saved && !repeated ? { question: redactContacts(payload.message) } : {}),
        }),
      );
    }

    await Promise.all(writes);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.OK,
      message: "Chat answer generated successfully",
      data: {
        // `model` stays internal: the browser never learns which engine answers.
        answer: result.answer,
        signature: historySigner.sign(result.answer),
        language: result.language,
        fallback: result.fallback,
        sources: result.sources,
        cards: result.cards ?? [],
        actions: result.actions ?? [],
        assistant: ASSISTANT_NAME,
      },
    });
  });

  return { chat };
};

export const chatController = createChatController(conversationService);
