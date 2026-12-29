import { z } from "zod";

/** Hard limits so a visitor cannot send an unbounded prompt upstream. */
export const MAX_MESSAGE_LENGTH = 500;
export const MAX_HISTORY_MESSAGES = 6;
/** What we actually forward to the model for each earlier turn. */
export const MAX_HISTORY_MESSAGE_LENGTH = 500;
/** Anything beyond this is rejected outright as abuse. */
export const MAX_HISTORY_MESSAGE_HARD_LIMIT = 8_000;

/**
 * Earlier turns are context only, so an over-long one is accepted here and
 * trimmed later (chat.history.ts) rather than rejected: a visitor must never
 * lose their question because the assistant's own previous answer was long.
 */
export const ChatHistoryItemZodSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z
    .string({ message: "History content must be text" })
    .trim()
    .min(1, "History content cannot be empty")
    .max(MAX_HISTORY_MESSAGE_HARD_LIMIT, "History content is too long"),
  /** Proof that an assistant turn was produced by this server. */
  signature: z.string().max(128, "History signature is too long").optional(),
});

export const ChatZodSchema = z.object({
  message: z
    .string({ message: "Message is required" })
    .trim()
    .min(1, "Message is required")
    .max(MAX_MESSAGE_LENGTH, `Message must be at most ${MAX_MESSAGE_LENGTH} characters`),
  locale: z.enum(["en", "bn"]).optional(),
  // Only shapes a slug can have. Anything else is ignored rather than rejected:
  // page context must never stop a visitor's question.
  projectSlug: z
    .string()
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional()
    .catch(undefined),
  history: z
    .array(ChatHistoryItemZodSchema)
    .max(MAX_HISTORY_MESSAGES, `History must have at most ${MAX_HISTORY_MESSAGES} messages`)
    .optional(),
});

export type TChatPayload = z.infer<typeof ChatZodSchema>;
export type TChatHistoryItem = z.infer<typeof ChatHistoryItemZodSchema>;

export const ChatValidation = {
  ChatZodSchema,
};
