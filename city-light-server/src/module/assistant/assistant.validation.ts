import { z } from "zod";

export const AskAssistantZodSchema = z.object({
  question: z
    .string({ message: "Question is required" })
    .trim()
    .min(3, "Question must be at least 3 characters")
    .max(500, "Question must be at most 500 characters"),
  locale: z.enum(["en", "bn"]).optional(),
});

export type TAskAssistantPayload = z.infer<typeof AskAssistantZodSchema>;

export const AssistantValidation = {
  AskAssistantZodSchema,
};
