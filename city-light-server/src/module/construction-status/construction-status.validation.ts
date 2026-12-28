import { z } from "zod";
import { ConstructionPhase } from "../../../prisma/generated/prisma/enums";
import { CONSTRUCTION_STAGE_COUNT } from "./construction-status.constants";

const emptyStringToNull = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? null : value;

const summarySchema = z.preprocess(
  emptyStringToNull,
  z
    .string({ message: "Summary must be text" })
    .trim()
    .max(1000, "Summary must be at most 1000 characters")
    .nullable()
    .optional(),
);

const stageProgressSchema = z
  .object({
    stageId: z
      .number({ message: "Stage id must be a number" })
      .int("Stage id must be a whole number")
      .min(1, "Stage id is out of range")
      .max(CONSTRUCTION_STAGE_COUNT, "Stage id is out of range"),
    progress: z
      .number({ message: "Stage progress must be a number" })
      .int("Stage progress must be a whole number")
      .min(0, "Stage progress cannot be below 0")
      .max(100, "Stage progress cannot exceed 100"),
  })
  .strict();

const stagesSchema = z
  .array(stageProgressSchema)
  .max(CONSTRUCTION_STAGE_COUNT, "At most 28 stages can be provided")
  .superRefine((stages, ctx) => {
    const seen = new Set<number>();

    stages.forEach((stage, index) => {
      if (seen.has(stage.stageId)) {
        ctx.addIssue({
          code: "custom",
          message: `Duplicate stage id: ${stage.stageId}`,
          path: [index, "stageId"],
        });
      }

      seen.add(stage.stageId);
    });
  });

export const CreateConstructionStatusZodSchema = z
  .object({
    propertyId: z.uuid("Property id must be a valid uuid"),
    phase: z
      .enum(ConstructionPhase, {
        message: "Phase must be ONGOING or COMPLETED",
      })
      .default(ConstructionPhase.ONGOING),
    summary: summarySchema,
    isPublished: z.boolean().optional(),
    stages: stagesSchema.optional(),
  })
  .strict();

export const UpdateConstructionStatusZodSchema = z
  .object({
    phase: z
      .enum(ConstructionPhase, {
        message: "Phase must be ONGOING or COMPLETED",
      })
      .optional(),
    summary: summarySchema,
    isPublished: z.boolean().optional(),
    stages: stagesSchema.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update",
  });

export const ConstructionStatusIdZodSchema = z.object({
  id: z.uuid("Construction status id must be a valid uuid"),
});

export type TCreateConstructionStatusPayload = z.infer<typeof CreateConstructionStatusZodSchema>;
export type TUpdateConstructionStatusPayload = z.infer<typeof UpdateConstructionStatusZodSchema>;
