import { z } from "zod";
import { InquiryStatus, InquiryType } from "../../../prisma/generated/prisma/enums";

const MAX_VISIT_DAYS_AHEAD = 365;
const DAY_MS = 24 * 60 * 60 * 1000;

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const CreatePropertyInquiryZodSchema = z
  .object({
    type: z.enum(InquiryType, { message: "Inquiry type is invalid" }).default(InquiryType.INTEREST),
    propertyId: z.uuid("Property id must be a valid uuid"),
    fullName: z
      .string({ message: "Full name is required" })
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(120, "Full name must be at most 120 characters"),
    email: z
      .string({ message: "Email is required" })
      .trim()
      .max(254, "Email must be at most 254 characters")
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email must be a valid email address"),
    phone: z
      .string({ message: "Phone number is required" })
      .trim()
      .max(32, "Phone number must be at most 32 characters")
      .regex(/^[+\d][\d\s().-]{6,}$/, "Phone number must be valid"),
    message: z.preprocess(
      emptyToUndefined,
      z
        .string({ message: "Message must be text" })
        .trim()
        .max(2000, "Message must be at most 2000 characters")
        .optional(),
    ),
    /** ISO date-time with an offset, so the visit time is unambiguous. */
    preferredDate: z.preprocess(
      emptyToUndefined,
      z.iso
        .datetime({ offset: true, message: "Preferred date must be a valid date and time" })
        .optional(),
    ),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.type !== InquiryType.VISIT) {
      return;
    }

    const fail = (message: string) =>
      ctx.addIssue({ code: "custom", path: ["preferredDate"], message });

    if (!data.preferredDate) {
      fail("Preferred date is required to schedule a visit");
      return;
    }

    const time = Date.parse(data.preferredDate);

    if (time <= Date.now()) {
      fail("Preferred date must be in the future");
    } else if (time > Date.now() + MAX_VISIT_DAYS_AHEAD * DAY_MS) {
      fail("Preferred date must be within one year");
    }
  });

export const PropertyInquiryIdZodSchema = z
  .object({ id: z.uuid("Inquiry id must be a valid uuid") })
  .strict();

export const ListPropertyInquiriesZodSchema = z
  .object({
    page: z.coerce
      .number({ message: "Page must be a number" })
      .int("Page must be a whole number")
      .positive("Page must be greater than zero")
      .optional(),
    limit: z.coerce
      .number({ message: "Limit must be a number" })
      .int("Limit must be a whole number")
      .positive("Limit must be greater than zero")
      .max(100, "Limit must be at most 100")
      .optional(),
    status: z.enum(InquiryStatus, { message: "Status is invalid" }).optional(),
    type: z.enum(InquiryType, { message: "Inquiry type is invalid" }).optional(),
  })
  .strict();

export const UpdatePropertyInquiryStatusZodSchema = z
  .object({ status: z.enum(InquiryStatus, { message: "Status is invalid" }) })
  .strict();

export type TCreatePropertyInquiryPayload = z.infer<typeof CreatePropertyInquiryZodSchema>;
export type TListPropertyInquiriesQuery = z.infer<typeof ListPropertyInquiriesZodSchema>;
export type TUpdatePropertyInquiryStatusPayload = z.infer<
  typeof UpdatePropertyInquiryStatusZodSchema
>;
