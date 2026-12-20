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

const nullableDate = z.preprocess(
  emptyStringToNull,
  z
    .string({ message: "Completion date must be a valid date" })
    .trim()
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: "Completion date must be a valid date",
    })
    .nullable()
    .optional(),
);

export const CreatePropertyZodSchema = z.object({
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

  // Project information
  projectAddress: nullableText("Project address", 1000),
  landFullLocation: nullableText("Land full location", 1000),
  designConsultant: nullableText("Design consultant", 500),
  completionDate: nullableDate,

  // Land and building specifications
  landArea: nullableNumber("Land area"),
  landAreaUnit: nullableText("Land area unit", 32),
  buildingCount: nullableInt("Number of buildings"),
  totalFloors: nullableInt("Number of levels/stories"),
  buildingStructure: nullableText("Building structure", 500),
  basementArea: nullableNumber("Basement area"),
  typicalFloorArea: nullableNumber("Typical floor area"),
  parkingCount: nullableInt("Number of parking spaces"),
  liftCount: nullableInt("Number of lifts"),
  staircaseCount: nullableInt("Number of staircases"),

  // Apartment specifications
  apartmentSize: nullableNumber("Apartment size"),
  carpetArea: nullableNumber("Carpet area"),
  unitsPerFloor: nullableInt("Units per floor"),
  totalUnits: nullableInt("Total units"),

  // Media
  thumbnail: nullableText("Thumbnail", 2000),
  images: z.array(z.string().trim().min(1)).optional(),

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

export const UpdatePropertyZodSchema = CreatePropertyZodSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required to update" },
);

export type TCreatePropertyPayload = z.infer<typeof CreatePropertyZodSchema>;
export type TUpdatePropertyPayload = z.infer<typeof UpdatePropertyZodSchema>;

export const AdminPropertyValidation = {
  CreatePropertyZodSchema,
  UpdatePropertyZodSchema,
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
