import { z } from "zod";
import type { PropertyStatus, PropertyType } from "../../../prisma/generated/prisma/enums";
import type { ChatMemory } from "./chat.memory";
import type { ChatLanguage } from "./chat.prompt";
import { formatPrice, STATUS } from "./chat.replies";

/**
 * Ranking, cards and comparisons, built only from published rows. Nothing here
 * calls a model, and a value the listing does not hold is shown as not listed.
 */

/** The columns ranking and cards need. */
export type Candidate = {
  slug: string;
  title: string;
  type: PropertyType;
  status: PropertyStatus;
  price: unknown;
  area: unknown;
  landArea: unknown;
  landAreaUnit: string | null;
  bedrooms: number | null;
  isFeatured: boolean;
  location: { slug: string; name: string };
};

type Criterion = "location" | "budget" | "bedrooms" | "size" | "status";

export type Ranked = {
  item: Candidate;
  exact: boolean;
  score: number;
  /** What differs from the request, in the visitor's language. */
  notes: string[];
};

export const CardZodSchema = z.object({
  slug: z.string(),
  title: z.string(),
  /** Status, area, bedrooms and size on one line. */
  summary: z.string(),
  price: z.string(),
  match: z.object({ exact: z.boolean(), label: z.string() }).optional(),
});

export const ActionZodSchema = z.object({
  kind: z.enum(["enquire", "visit", "consult", "browse", "landowner", "support"]),
  label: z.string(),
  slug: z.string().optional(),
});

export type PropertyCard = z.infer<typeof CardZodSchema>;
export type ChatAction = z.infer<typeof ActionZodSchema>;

export const MAX_CARDS = 3;

const WEIGHT: Record<Criterion, number> = {
  location: 40,
  budget: 30,
  bedrooms: 20,
  status: 15,
  size: 15,
};
/** How far outside a stated budget or size a partial match may be. */
const TOLERANCE = 0.25;

const bn = (language: ChatLanguage) => language === "bn";
const number = (value: number, language: ChatLanguage) =>
  new Intl.NumberFormat(bn(language) ? "bn-BD" : "en-IN").format(value);

const known = (value: unknown) => (value === null || value === undefined ? null : Number(value) || null);

/** "met", a note saying how it differs, or null when too far off to suggest. */
const range = (
  value: number | null,
  min: number | undefined,
  max: number | undefined,
  notes: { over: string; under: string; unknown: string },
): "met" | { note: string; credit: number } | null => {
  if (value === null) return { note: notes.unknown, credit: 0 };
  if (max !== undefined && value > max) {
    return value <= max * (1 + TOLERANCE) ? { note: notes.over, credit: 0.5 } : null;
  }
  if (min !== undefined && value < min) {
    return value >= min * (1 - TOLERANCE) ? { note: notes.under, credit: 0.5 } : null;
  }

  return "met";
};

/**
 * Type is a hard requirement (land is never offered for a flat). Every other
 * stated requirement either counts towards the score or is reported as a
 * difference. A listing that meets none of what was asked is left out.
 */
export const rankProperties = (
  items: Candidate[],
  memory: ChatMemory,
  language: ChatLanguage,
): Ranked[] => {
  const say = (en: string, bangla: string) => (bn(language) ? bangla : en);
  const ranked: Ranked[] = [];

  for (const item of items) {
    if (memory.type && item.type !== memory.type) continue;

    const notes: string[] = [];
    let score = 0;
    let met = memory.type ? 1 : 0;
    let stated = 0;
    let rejected = false;
    const add = (key: Criterion, result: "met" | { note: string; credit: number } | null) => {
      stated += 1;
      if (result === null) {
        rejected = true;
      } else if (result === "met") {
        met += 1;
        score += WEIGHT[key];
      } else {
        notes.push(result.note);
        score += WEIGHT[key] * result.credit;
      }
    };

    if (memory.locations.length > 0) {
      add(
        "location",
        memory.locations.includes(item.location.slug)
          ? "met"
          : { note: say("different area", "অন্য এলাকা"), credit: 0 },
      );
    }
    if (memory.minPrice !== undefined || memory.maxPrice !== undefined) {
      add(
        "budget",
        range(known(item.price), memory.minPrice, memory.maxPrice, {
          over: say("over your budget", "বাজেটের বেশি"),
          under: say("below your range", "বাজেটের কম"),
          unknown: say("price not listed", "মূল্য তালিকাভুক্ত নেই"),
        }),
      );
    }
    if (memory.bedrooms !== undefined) {
      const difference = item.bedrooms === null ? null : Math.abs(item.bedrooms - memory.bedrooms);
      add(
        "bedrooms",
        difference === 0
          ? "met"
          : difference === null
            ? { note: say("bedrooms not listed", "বেডরুম তালিকাভুক্ত নেই"), credit: 0 }
            : difference === 1
              ? {
                  note: say(
                    `${item.bedrooms} bedrooms, not ${memory.bedrooms}`,
                    `${number(item.bedrooms as number, language)} বেডরুম, ${number(memory.bedrooms, language)} নয়`,
                  ),
                  credit: 0.25,
                }
              : null,
      );
    }
    if (memory.status) {
      add(
        "status",
        item.status === memory.status
          ? "met"
          : {
              note: say(
                `${STATUS[item.status].en}, not ${STATUS[memory.status].en}`,
                `${STATUS[item.status].bn}, ${STATUS[memory.status].bn} নয়`,
              ),
              credit: 0,
            },
      );
    }
    if (memory.minArea !== undefined || memory.maxArea !== undefined) {
      add(
        "size",
        range(known(item.area), memory.minArea, memory.maxArea, {
          over: say("larger than asked", "চাওয়া আয়তনের বেশি"),
          under: say("smaller than asked", "চাওয়া আয়তনের কম"),
          unknown: say("size not listed", "আয়তন তালিকাভুক্ত নেই"),
        }),
      );
    }

    if (rejected || (stated > 0 && met === 0)) continue;

    ranked.push({ item, exact: notes.length === 0, score, notes });
  }

  const byPrice = memory.minPrice !== undefined || memory.maxPrice !== undefined;

  return ranked.sort(
    (a, b) =>
      Number(b.exact) - Number(a.exact) ||
      b.score - a.score ||
      Number(b.item.isFeatured) - Number(a.item.isFeatured) ||
      (byPrice
        ? (known(a.item.price) ?? Number.MAX_SAFE_INTEGER) -
          (known(b.item.price) ?? Number.MAX_SAFE_INTEGER)
        : 0),
  );
};

const sizeText = (item: Candidate, language: ChatLanguage) => {
  if (item.type === "LAND" && known(item.landArea)) {
    const unit =
      item.landAreaUnit === "KATHA"
        ? bn(language) ? "কাঠা" : "katha"
        : (item.landAreaUnit ?? "").toLowerCase().replaceAll("_", " ");

    return `${number(Number(item.landArea), language)} ${unit}`.trim();
  }
  const area = known(item.area);

  return area && item.type !== "LAND"
    ? `${number(area, language)} ${bn(language) ? "বর্গফুট" : "sqft"}`
    : null;
};

const bedroomText = (item: Candidate, language: ChatLanguage) =>
  item.bedrooms
    ? `${number(item.bedrooms, language)} ${bn(language) ? "বেডরুম" : "bed"}`
    : null;

const priceText = (item: Candidate, language: ChatLanguage) =>
  formatPrice(item.price, language) ??
  (bn(language) ? "মূল্য তালিকাভুক্ত নেই" : "Price not listed");

/** `label` marks exact and partial matches; without requirements neither applies. */
export const toCard = (
  item: Candidate,
  language: ChatLanguage,
  match?: Pick<Ranked, "exact" | "notes">,
): PropertyCard => ({
  slug: item.slug,
  title: item.title,
  summary: [
    STATUS[item.status][language],
    item.location.name,
    bedroomText(item, language),
    sizeText(item, language),
  ]
    .filter(Boolean)
    .join(" · "),
  price: priceText(item, language),
  ...(match
    ? {
        match: {
          exact: match.exact,
          label: match.exact
            ? bn(language) ? "পুরোপুরি মিলেছে" : "Exact match"
            : `${bn(language) ? "আংশিক মিল" : "Partial match"}: ${match.notes.join(", ")}`,
        },
      }
    : {}),
});

/** One line per attribute, so it reads well on a narrow screen. */
export const comparisonText = (items: Candidate[], language: ChatLanguage) => {
  const missing = bn(language) ? "তালিকাভুক্ত নেই" : "not listed";
  const rows: [string, string, (item: Candidate) => string | null][] = [
    ["Price", "মূল্য", (item) => formatPrice(item.price, language)],
    ["Status", "অবস্থা", (item) => STATUS[item.status][language]],
    ["Area", "এলাকা", (item) => item.location.name],
    ["Bedrooms", "বেডরুম", (item) => (item.bedrooms ? number(item.bedrooms, language) : null)],
    ["Size", "আয়তন", (item) => sizeText(item, language)],
  ];
  const names = items.map((item, index) => `${index + 1}. ${item.title}`);
  const table = rows.map(([en, bangla, value]) => {
    const values = items.map((item, index) => `${index + 1}) ${value(item) ?? missing}`);

    return `${bn(language) ? bangla : en}: ${values.join(" | ")}`;
  });

  return [bn(language) ? "তুলনা:" : "Comparison:", ...names, "", ...table].join("\n");
};

export type Requirement = "location" | "budget" | "type" | "bedrooms";

/** The first thing not yet known and not already asked about. */
export const nextQuestion = (memory: ChatMemory): Requirement | null => {
  const missing: [Requirement, boolean][] = [
    ["location", memory.locations.length === 0],
    ["budget", memory.minPrice === undefined && memory.maxPrice === undefined],
    ["type", memory.type === undefined],
    ["bedrooms", memory.type === "RESIDENTIAL" && memory.bedrooms === undefined],
  ];

  return missing.find(([key, unknown]) => unknown && !memory.asked.includes(key))?.[0] ?? null;
};

export const questionText = (key: Requirement, language: ChatLanguage) =>
  ({
    location: ["Which area do you prefer?", "কোন এলাকায় খুঁজছেন?"],
    budget: ["What is your budget?", "আপনার বাজেট কত?"],
    type: [
      "Are you looking for a flat, commercial space or land?",
      "ফ্ল্যাট, বাণিজ্যিক স্পেস নাকি জমি খুঁজছেন?",
    ],
    bedrooms: ["How many bedrooms do you need?", "কয়টি বেডরুম দরকার?"],
  })[key][bn(language) ? 1 : 0] as string;

export const action = (
  kind: ChatAction["kind"],
  language: ChatLanguage,
  slug?: string,
): ChatAction => ({
  kind,
  label: {
    enquire: ["Send an enquiry", "জিজ্ঞাসা পাঠান"],
    visit: ["Request a site visit", "সাইট ভিজিটের অনুরোধ করুন"],
    consult: ["Talk to our team", "আমাদের টিমের সাথে কথা বলুন"],
    browse: ["See all projects", "সব প্রজেক্ট দেখুন"],
    landowner: ["Discuss a land partnership", "জমির অংশীদারিত্ব নিয়ে কথা বলুন"],
    support: ["Ask our team to contact me", "আমার সাথে যোগাযোগ করতে বলুন"],
  }[kind][bn(language) ? 1 : 0] as string,
  ...(slug ? { slug } : {}),
});
