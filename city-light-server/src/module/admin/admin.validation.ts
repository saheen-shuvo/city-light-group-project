import { z } from "zod";
import { PropertyStatus, PropertyType } from "../../../prisma/generated/prisma/enums";

const emptyStringToNull = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? null : value;

const nullableText = (label: string, max = 2000) =>
  z.preprocess(
    emptyStringToNull,
    z
      .string({ message: `${label} must be text` })
      .trim()
      .max(max, `${label} must be at most ${max} characters`)
      .nullable()
      .optional(),
  );

const nullableNumber = (label: string) =>
  z.preprocess(
    emptyStringToNull,
    z
      .number({ message: `${label} must be a number` })
      .nonnegative(`${label} cannot be negative`)
      .nullable()
      .optional(),
  );

const nullableInt = (label: string) =>
  z.preprocess(
    emptyStringToNull,
    z
      .number({ message: `${label} must be a number` })
      .int(`${label} must be a whole number`)
      .nonnegative(`${label} cannot be negative`)
      .nullable()
      .optional(),
  );

const nullableDate = (label: string) =>
  z.preprocess(
    emptyStringToNull,
    z
      .string({ message: `${label} must be a valid date` })
      .trim()
      .refine((value) => !Number.isNaN(Date.parse(value)), {
        message: `${label} must be a valid date`,
      })
      .nullable()
      .optional(),
  );

const nullableCoordinate = (label: string, limit: number) =>
  z.preprocess(
    emptyStringToNull,
    z
      .number({ message: `${label} must be a number` })
      .min(-limit, `${label} must be between -${limit} and ${limit}`)
      .max(limit, `${label} must be between -${limit} and ${limit}`)
      .nullable()
      .optional(),
  );

const YOUTUBE_URL_PATTERN =
  /^https?:\/\/(?:(?:www\.|m\.)?youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)[\w-]{11}(?:[?&#/]\S*)?$/i;

const BROCHURE_URL_PATTERN =
  /^(?:\/brochures\/property\/[A-Za-z0-9][A-Za-z0-9._-]*\.pdf|https?:\/\/\S+)$/i;

/**
 * A path on this site, or a web address. Refuses other schemes (javascript:,
 * data:), protocol-relative links, backslashes and `..` segments.
 */
const MEDIA_URL_PATTERN =
  /^(?:https?:\/\/\S+|\/(?![/\\])(?!(?:[^?#]*\/)?(?:\.|%2e){2}(?:[/?#]|$))[^\\\p{Cc}]*)$/iu;

const MEDIA_URL_MESSAGE =
  "Use an uploaded file or a link starting with http:// or https://. / আপলোড করা ফাইল অথবা http:// বা https:// দিয়ে শুরু হওয়া লিংক ব্যবহার করুন।";

const mediaUrl = z
  .string()
  .trim()
  .min(1)
  .max(2048, MEDIA_URL_MESSAGE)
  .regex(MEDIA_URL_PATTERN, MEDIA_URL_MESSAGE);

const nullableUrl = (pattern: RegExp, message: string) =>
  z.preprocess(
    emptyStringToNull,
    z.string({ message }).trim().max(2048, message).regex(pattern, message).nullable().optional(),
  );

const PropertyFieldsZodSchema = z.object({
  title: z
    .string({ message: "Title is required" })
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(255, "Title must be at most 255 characters"),
  description: z
    .string({ message: "Description is required" })
    .trim()
    .min(10, "Description must be at least 10 characters"),
  type: z.enum(PropertyType, {
    message: "Type must be RESIDENTIAL, COMMERCIAL or LAND",
  }),
  status: z.enum(PropertyStatus).optional(),

  // Basic property information
  price: nullableNumber("Price"),
  area: nullableNumber("Area"),
  bedrooms: nullableInt("Bedrooms"),
  bathrooms: nullableInt("Bathrooms"),
  address: nullableText("Address", 500),
  latitude: nullableCoordinate("Latitude", 90),
  longitude: nullableCoordinate("Longitude", 180),

  // Project information
  designConsultant: nullableText("Design consultant", 500),
  launchDate: nullableDate("Launch date"),
  completionDate: nullableDate("Completion date"),

  // Land and building
  landArea: nullableNumber("Land area"),
  landAreaUnit: nullableText("Land area unit", 32),
  buildingCount: nullableInt("Number of buildings"),
  totalFloors: nullableInt("Number of levels/stories"),
  buildingStructure: nullableText("Building structure", 500),
  basementArea: nullableNumber("Basement area"),
  parkingCount: nullableInt("Number of parking spaces"),
  liftCount: nullableInt("Number of lifts"),
  staircaseCount: nullableInt("Number of staircases"),

  // Units
  unitsPerFloor: nullableInt("Units per floor"),
  totalUnits: nullableInt("Total units"),

  // Media: the first image is used as the cover photo.
  images: z.array(mediaUrl).max(100, "At most 100 images can be added").optional(),
  floorPlans: z
    .array(mediaUrl)
    .max(50, "At most 50 floor plans can be added")
    .optional(),
  videoUrl: nullableUrl(YOUTUBE_URL_PATTERN, "Video must be a valid YouTube link"),
  brochureUrl: nullableUrl(
    BROCHURE_URL_PATTERN,
    "Brochure must be an uploaded PDF or a link starting with http:// or https://",
  ),

  // Publishing
  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional(),

  // Relations
  categoryId: z.uuid("Category id must be a valid uuid"),
  locationId: z.uuid("Location id must be a valid uuid"),
  amenityIds: z
    .array(z.uuid("Amenity id must be a valid uuid"))
    .max(100, "At most 100 amenities can be assigned")
    .optional(),
});

/** A map pin needs both values, so they must be sent (or cleared) together. */
const hasCompleteCoordinates = (data: {
  latitude?: number | null | undefined;
  longitude?: number | null | undefined;
}) => (data.latitude ?? null) === null === ((data.longitude ?? null) === null);

const coordinatesIssue = {
  message: "Latitude and longitude must be provided together",
  path: ["latitude"],
};

export const CreatePropertyZodSchema = PropertyFieldsZodSchema.refine(
  hasCompleteCoordinates,
  coordinatesIssue,
);

export const UpdatePropertyZodSchema = PropertyFieldsZodSchema.partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update",
  })
  .refine(hasCompleteCoordinates, coordinatesIssue);

export type TCreatePropertyPayload = z.infer<typeof CreatePropertyZodSchema>;
export type TUpdatePropertyPayload = z.infer<typeof UpdatePropertyZodSchema>;

export const AdminPropertyValidation = {
  CreatePropertyZodSchema,
  UpdatePropertyZodSchema,
};

export const CreateLocationZodSchema = z.object({
  name: z
    .string({ message: "Location name is required" })
    .trim()
    .min(2, "Location name must be at least 2 characters")
    .max(120, "Location name must be at most 120 characters"),
  area: nullableText("Area", 120),
  city: nullableText("City", 120),
});

export type TCreateLocationPayload = z.infer<typeof CreateLocationZodSchema>;

export const AdminLocationValidation = {
  CreateLocationZodSchema,
};

const REVIEW_IMAGE_URL_PATTERN =
  /^\/images\/reviews\/[A-Za-z0-9][A-Za-z0-9._-]*\.(?:jpg|jpeg|png|webp|gif|avif)$/;

export const CreateReviewZodSchema = z.object({
  imageUrl: z
    .string({ message: "Review image URL is required" })
    .trim()
    .min(1, "Review image URL is required")
    .max(2048, "Review image URL must be at most 2048 characters")
    .regex(
      REVIEW_IMAGE_URL_PATTERN,
      "Review image must be an uploaded image stored in /images/reviews/",
    ),
});

export type TCreateReviewPayload = z.infer<typeof CreateReviewZodSchema>;

export const AdminReviewValidation = {
  CreateReviewZodSchema,
};
