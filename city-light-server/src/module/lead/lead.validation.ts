import { z } from "zod";
import { LeadStatus, LeadType } from "../../../prisma/generated/prisma/enums";

/** Bump when the follow-up consent wording (messages/*.json) changes. */
export const LEAD_CONSENT_VERSION = "lead-2026-12-v1";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Bangladesh is UTC+6 all year. */
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

/** Today in Dhaka, as the midnight-UTC value a date column holds. */
export const dhakaDate = (now: number = Date.now()) =>
  new Date(Math.floor((now + DHAKA_OFFSET_MS) / DAY_MS) * DAY_MS);

export const toDate = (value: string) => new Date(`${value}T00:00:00Z`);

const isoDate = z.iso.date("Date must be written as YYYY-MM-DD");

export const CreateLeadZodSchema = z
  .object({
    type: z.enum(LeadType, { message: "Request type is invalid" }),
    propertySlug: z.string().trim().max(200).optional(),
    message: z.preprocess(
      (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
      z.string().trim().max(1000, "Message must be at most 1000 characters").optional(),
    ),
    preferredDate: isoDate.optional(),
    consent: z.literal(true, { message: "Consent is required" }),
    consentVersion: z.literal(LEAD_CONSENT_VERSION, { message: "Please reload the page" }),
    locale: z.enum(["en", "bn"]),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (!data.preferredDate) return;

    const time = toDate(data.preferredDate).getTime();
    const today = dhakaDate().getTime();
    if (time < today || time > today + 365 * DAY_MS) {
      ctx.addIssue({
        code: "custom",
        path: ["preferredDate"],
        message: "Preferred date must be within the coming year",
      });
    }
  });

export const SearchLeadsZodSchema = z
  .object({
    page: z.number().int().positive().max(100_000).optional(),
    limit: z.number().int().positive().max(100).optional(),
    search: z.string().trim().max(100, "Search is too long").optional(),
    status: z.enum(LeadStatus).optional(),
    type: z.enum(LeadType).optional(),
    /** An admin id, or "unassigned". */
    assignedToId: z.string().max(64).optional(),
    followUp: z.enum(["overdue", "today", "upcoming"]).optional(),
  })
  .strict();

export const LeadIdZodSchema = z.object({ id: z.uuid("Lead id must be a valid uuid") });

export const UpdateLeadZodSchema = z
  .object({
    status: z.enum(LeadStatus).optional(),
    assignedToId: z.string().min(1).max(64).nullable().optional(),
    followUpAt: isoDate.nullable().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, "Nothing to update");

export const LeadNoteZodSchema = z
  .object({ body: z.string().trim().min(1, "Note is empty").max(2000, "Note is too long") })
  .strict();

export type TCreateLeadPayload = z.infer<typeof CreateLeadZodSchema>;
export type TSearchLeadsPayload = z.infer<typeof SearchLeadsZodSchema>;
export type TUpdateLeadPayload = z.infer<typeof UpdateLeadZodSchema>;
