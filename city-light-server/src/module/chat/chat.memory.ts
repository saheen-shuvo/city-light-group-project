import { z } from "zod";
import { PropertyStatus, PropertyType } from "../../../prisma/generated/prisma/enums";
import type { AssistantFilters } from "../assistant/assistant.interface";
import { ActionZodSchema, CardZodSchema, MAX_CARDS } from "./chat.recommend";
import type { Understanding } from "./chat.understanding";

/** What the visitor has told us they want, plus the projects just discussed. */
const MemoryZodSchema = z.object({
  locations: z.array(z.string()).max(5).default([]),
  type: z.enum(PropertyType).optional(),
  status: z.enum(PropertyStatus).optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  minArea: z.number().optional(),
  maxArea: z.number().optional(),
  bedrooms: z.number().optional(),
  /** Slugs in the order last listed, for "the second one". */
  projects: z.array(z.string()).max(5).default([]),
  /** The single project being talked about, for "this one". */
  focus: z.string().optional(),
  /** Follow-up questions already put, so none is repeated. */
  asked: z.array(z.string()).max(8).default([]),
  /** The one the visitor is being asked right now. */
  pending: z.string().optional(),
});

export type ChatMemory = z.infer<typeof MemoryZodSchema>;

export const HISTORY_LIMIT = 20;
export const STORED_CONTENT_CHARS = 600;

const StateZodSchema = z.object({
  memory: MemoryZodSchema,
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
        cards: z.array(CardZodSchema).max(MAX_CARDS).optional(),
        actions: z.array(ActionZodSchema).max(3).optional(),
      }),
    )
    .max(HISTORY_LIMIT),
});

export type ChatState = z.infer<typeof StateZodSchema>;

export const emptyMemory = (): ChatMemory => ({ locations: [], projects: [], asked: [] });

/** Stored JSON is re-checked; anything unexpected starts a clean state. */
export const readState = (value: unknown): ChatState => {
  const parsed = StateZodSchema.safeParse(value);

  return parsed.success ? parsed.data : { memory: emptyMemory(), messages: [] };
};

/**
 * Adds one finished turn to what is stored now, which another request may have
 * changed since `base` was read: its messages are kept, and only the
 * preferences this turn actually changed are applied on top.
 */
export const applyTurn = (current: unknown, base: unknown, next: ChatState): ChatState => {
  const latest = readState(current);
  const before: Record<string, unknown> = readState(base).memory;
  const after: Record<string, unknown> = next.memory;
  const memory: Record<string, unknown> = { ...latest.memory };

  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) memory[key] = after[key];
  }

  return {
    memory: memory as ChatMemory,
    messages: [...latest.messages, ...next.messages.slice(-2)].slice(-HISTORY_LIMIT),
  };
};

/** Newer statements replace older ones; what is not mentioned is kept. */
export const mergeMemory = (
  memory: ChatMemory,
  understanding: Understanding,
  locationSlugs: string[],
): ChatMemory => {
  const { slots, clear, words } = understanding;
  // "show all projects", "total": the visitor is widening the search again.
  const everything = words.includes("all") || words.includes("total") || words.includes("সব");
  const next: ChatMemory = everything
    ? { ...emptyMemory(), projects: memory.projects, focus: memory.focus }
    : { ...memory };
  next.pending = undefined;
  // "any area" answers the question for good.
  next.asked = [...new Set([...next.asked, ...clear])].slice(-8);

  if (clear.includes("location")) next.locations = [];
  if (clear.includes("budget")) next.minPrice = next.maxPrice = undefined;
  if (clear.includes("type")) next.type = undefined;
  if (clear.includes("status")) next.status = undefined;
  if (clear.includes("size")) next.minArea = next.maxArea = undefined;
  if (clear.includes("bedrooms")) next.bedrooms = undefined;

  if (locationSlugs.length > 0) next.locations = locationSlugs.slice(0, 5);

  // A new budget or size replaces the whole range, not one end of it.
  if (slots.minPrice !== undefined || slots.maxPrice !== undefined) {
    next.minPrice = slots.minPrice;
    next.maxPrice = slots.maxPrice;
  }
  if (slots.minArea !== undefined || slots.maxArea !== undefined) {
    next.minArea = slots.minArea;
    next.maxArea = slots.maxArea;
  }
  if (slots.type) {
    // Bedrooms describe homes; they make no sense for land or shops.
    if (slots.type !== PropertyType.RESIDENTIAL) next.bedrooms = undefined;
    next.type = slots.type;
  }
  if (slots.status) next.status = slots.status;
  if (slots.bedrooms !== undefined) next.bedrooms = slots.bedrooms;

  return next;
};

export const memoryFilters = (memory: ChatMemory): AssistantFilters => ({
  locationSlugs: memory.locations,
  type: memory.type,
  status: memory.status,
  minPrice: memory.minPrice,
  maxPrice: memory.maxPrice,
  minArea: memory.minArea,
  maxArea: memory.maxArea,
  bedrooms: memory.bedrooms,
  searchTerms: [],
});
