import { z } from "zod";
import { KnowledgeCategory } from "../../../prisma/generated/prisma/enums";
import { normalizeText } from "./knowledge.search";

/** Blank becomes null, so clearing a field on edit really clears it. */
const text = (max: number) =>
  z
    .string()
    .transform((value) => normalizeText(value).trim())
    .pipe(z.string().max(max, `Must be at most ${max} characters`))
    .transform((value) => value || null)
    .nullish()
    .transform((value) => value ?? null);

export const KnowledgeContentZodSchema = z
  .object({
    category: z.enum(KnowledgeCategory),
    titleEn: text(200),
    contentEn: text(2000),
    titleBn: text(200),
    contentBn: text(2000),
    keywords: text(500),
    isPublished: z.boolean().default(false),
  })
  .strict()
  .refine((entry) => Boolean(entry.titleEn) === Boolean(entry.contentEn), {
    message: "English needs both a title and content",
    path: ["contentEn"],
  })
  .refine((entry) => Boolean(entry.titleBn) === Boolean(entry.contentBn), {
    message: "Bengali needs both a title and content",
    path: ["contentBn"],
  })
  .refine((entry) => Boolean(entry.titleEn || entry.titleBn), {
    message: "Write the entry in English, Bengali or both",
    path: ["titleEn"],
  });

/** Either a whole entry, or only the publish switch. */
export const UpdateKnowledgeZodSchema = z.union([
  z.object({ isPublished: z.boolean() }).strict(),
  KnowledgeContentZodSchema,
]);

export const ImportKnowledgeZodSchema = z
  .object({ entries: z.array(KnowledgeContentZodSchema).min(1).max(50) })
  .strict();

export const ListKnowledgeZodSchema = z
  .object({
    page: z.coerce.number().int().positive().max(100_000).optional(),
    limit: z.coerce.number().int().positive().max(100).optional(),
    search: z.string().trim().max(100).optional(),
    category: z.enum(KnowledgeCategory).optional(),
    status: z.enum(["published", "draft"]).optional(),
  })
  .strict();

export const KnowledgeIdZodSchema = z.object({ id: z.uuid("Entry id must be a valid uuid") });

export type TKnowledgeContent = z.infer<typeof KnowledgeContentZodSchema>;
export type TUpdateKnowledge = z.infer<typeof UpdateKnowledgeZodSchema>;
export type TListKnowledgeQuery = z.infer<typeof ListKnowledgeZodSchema>;
