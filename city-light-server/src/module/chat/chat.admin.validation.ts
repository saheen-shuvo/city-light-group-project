import { z } from "zod";

export const SearchChatVisitorsZodSchema = z
  .object({
    page: z.number().int().positive().max(100_000).optional(),
    limit: z.number().int().positive().max(100).optional(),
    search: z.string().trim().max(100, "Search is too long").optional(),
  })
  .strict();

export const ChatVisitorIdZodSchema = z.object({ id: z.uuid("Visitor id must be a valid uuid") });

export type TSearchChatVisitorsPayload = z.infer<typeof SearchChatVisitorsZodSchema>;

export const AnalyticsQueryZodSchema = z
  .object({ from: z.iso.date().optional(), to: z.iso.date().optional() })
  .strict()
  .refine(
    ({ from, to }) => {
      const days = (Date.parse(to ?? new Date().toISOString().slice(0, 10)) - Date.parse(from ?? "")) / 86_400_000;
      return !from || (days >= 0 && days <= 366);
    },
    { message: "Choose a range of up to one year" },
  );

export type TAnalyticsQuery = z.infer<typeof AnalyticsQueryZodSchema>;
