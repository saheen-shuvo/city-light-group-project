import { z } from "zod";

/** Bump when the consent wording in the form (messages/*.json) changes. */
export const CHAT_CONSENT_VERSION = "2026-12-v2";

const BENGALI_DIGITS = "০১২৩৪৫৬৭৮৯";

/** "০১৭১২-৩৪৫৬৭৮", "+880 1712 345678" → digits with an optional leading "+". */
export const normalizePhone = (value: string) =>
  value.replace(/[০-৯]/g, (digit) => String(BENGALI_DIGITS.indexOf(digit))).replace(/[\s()-]/g, "");

export const RegisterChatVisitorZodSchema = z
  .object({
    name: z
      .string({ message: "Name is required" })
      // Control characters and runs of whitespace have no place in a name.
      .transform((value) => value.replace(/[\p{Cc}\s]+/gu, " ").trim())
      .pipe(
        z
          .string()
          .min(2, "Name must be at least 2 characters")
          .max(80, "Name must be at most 80 characters"),
      ),
    phone: z
      .string({ message: "Phone number is required" })
      .max(32, "Phone number is too long")
      .transform(normalizePhone)
      .pipe(z.string().regex(/^\+?\d{7,15}$/, "Phone number is not valid")),
    email: z.preprocess(
      (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
      z
        .string({ message: "Email must be text" })
        .trim()
        .max(254, "Email must be at most 254 characters")
        .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email must be a valid email address")
        .optional(),
    ),
    consent: z.literal(true, { message: "Consent is required" }),
    /** The wording the form showed; see CHAT_CONSENT_VERSION. */
    consentVersion: z.string().max(20).optional(),
    locale: z.enum(["en", "bn"]),
  })
  .strict();

export type TRegisterChatVisitorPayload = z.infer<typeof RegisterChatVisitorZodSchema>;

export const ChatConsentZodSchema = z
  .object({
    consent: z.literal(true, { message: "Consent is required" }),
    consentVersion: z.literal(CHAT_CONSENT_VERSION, { message: "Please reload the page" }),
  })
  .strict();
