import { z } from "zod";
import { LandInquiryStatus } from "../../../prisma/generated/prisma/enums";

export const PROPERTY_CATEGORIES = ["residential"] as const;
export const LAND_LOCATIONS = [
  "mirpur-12",
  "pallabi",
  "sagufta-housing",
  "uttara-sector-17",
] as const;

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optionalText = (label: string, max: number) =>
  z.preprocess(
    emptyToUndefined,
    z
      .string({ message: `${label} must be text` })
      .trim()
      .max(max, `${label} must be at most ${max} characters`)
      .optional(),
  );

const optionalEmail = z.preprocess(
  emptyToUndefined,
  z
    .string({ message: "Email must be text" })
    .trim()
    .max(254, "Email must be at most 254 characters")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email must be a valid email address")
    .optional(),
);

const optionalLandSize = z.preprocess(
  emptyToUndefined,
  z.coerce
    .number({ message: "Land size must be a number" })
    .positive("Land size must be greater than zero")
    .max(99_999_999.99, "Land size is too large")
    .optional(),
);

const optionalLocation = z.preprocess(
  emptyToUndefined,
  z
    .enum(LAND_LOCATIONS, {
      message: "Location is invalid",
    })
    .optional(),
);

export const CreateLandInquiryZodSchema = z
  .object({
    fullName: z
      .string({ message: "Full name is required" })
      .trim()
      .min(1, "Full name is required")
      .max(120, "Full name must be at most 120 characters"),
    propertyCategory: z.enum(PROPERTY_CATEGORIES, {
      message: "Property category is invalid",
    }),
    landAddress: optionalText("Land address", 500),
    location: optionalLocation,
    phone: z
      .string({ message: "Phone number is required" })
      .trim()
      .min(1, "Phone number is required")
      .max(32, "Phone number must be at most 32 characters"),
    landSizeKatha: optionalLandSize,
    email: optionalEmail,
  })
  .strict();

export const LandInquiryIdZodSchema = z
  .object({
    id: z.uuid("Inquiry id must be a valid uuid"),
  })
  .strict();

export const ListLandInquiriesZodSchema = z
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
    status: z
      .enum(LandInquiryStatus, {
        message: "Status is invalid",
      })
      .optional(),
  })
  .strict();

export const UpdateLandInquiryStatusZodSchema = z
  .object({
    status: z.enum(LandInquiryStatus, {
      message: "Status is invalid",
    }),
  })
  .strict();

export type TCreateLandInquiryPayload = z.infer<typeof CreateLandInquiryZodSchema>;
export type TListLandInquiriesQuery = z.infer<typeof ListLandInquiriesZodSchema>;
export type TUpdateLandInquiryStatusPayload = z.infer<typeof UpdateLandInquiryStatusZodSchema>;
