import { z } from "zod";
import { PropertyStatus, PropertyType } from "../../../prisma/generated/prisma/enums";

const slugSchema = z
  .string({ message: "Slug is required" })
  .trim()
  .toLowerCase()
  .min(3, "Slug must be at least 3 characters")
  .max(255, "Slug must be at most 255 characters")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug may only contain lowercase letters, numbers and single hyphens",
  );

export const CreatePropertyZodSchema = z.object({
  title: z
    .string({ message: "Title is required" })
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(255, "Title must be at most 255 characters"),
  slug: slugSchema,
  description: z
    .string({ message: "Description is required" })
    .trim()
    .min(10, "Description must be at least 10 characters"),
  type: z.enum(PropertyType, {
    message: "Type must be RESIDENTIAL, COMMERCIAL or LAND",
  }),
  status: z.enum(PropertyStatus).optional(),
  price: z.number().nonnegative("Price cannot be negative").nullish(),
  area: z.number().nonnegative("Area cannot be negative").nullish(),
  bedrooms: z.number().int("Bedrooms must be a whole number").nonnegative().nullish(),
  bathrooms: z.number().int("Bathrooms must be a whole number").nonnegative().nullish(),
  address: z.string().trim().nullish(),
  thumbnail: z.string().trim().nullish(),
  images: z.array(z.string()).optional(),
  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  categoryId: z.uuid("Category id must be a valid uuid"),
  locationId: z.uuid("Location id must be a valid uuid"),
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
