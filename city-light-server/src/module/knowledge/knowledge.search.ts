import { Prisma, type PrismaClient } from "../../../prisma/generated/prisma/client";
import { prisma } from "../../lib/prisma";

/** Context budget: how many entries reach the model, and how long each may be. */
export const MAX_KNOWLEDGE_ENTRIES = 3;
export const MAX_KNOWLEDGE_CHARS = 600;
/** One title/keyword hit, or two different words found in the content. */
export const MIN_KNOWLEDGE_SCORE = 2;
const MAX_CONCEPTS = 8;

export type KnowledgeMatch = {
  titleEn: string | null;
  contentEn: string | null;
  titleBn: string | null;
  contentBn: string | null;
  score: number;
};

/** One spelling for both stored text and questions (matters for Bengali). */
export const normalizeText = (value: string) =>
  value.normalize("NFC").replace(/[\u200c\u200d]/g, "");

/** Words for the same idea, so a question in one language finds the other. */
const SYNONYMS = [
  ["price", "cost", "rate", "মূল্য", "দাম"],
  ["payment", "installment", "instalment", "পেমেন্ট", "কিস্তি", "পরিশোধ"],
  ["booking", "book", "reserve", "reservation", "বুকিং", "বুক"],
  ["visit", "tour", "ভিজিট", "পরিদর্শন"],
  ["handover", "delivery", "হস্তান্তর", "ডেলিভারি"],
  ["loan", "finance", "mortgage", "লোন", "ঋণ"],
  ["registration", "register", "deed", "রেজিস্ট্রেশন", "নিবন্ধন", "দলিল"],
  ["land", "plot", "জমি", "প্লট"],
  ["landowner", "জমির মালিক", "ভূমি মালিক"],
  ["partnership", "joint venture", "sharing", "যৌথ", "শেয়ার", "অংশীদার"],
  ["apartment", "flat", "অ্যাপার্টমেন্ট", "ফ্ল্যাট"],
  ["commercial", "shop", "বাণিজ্যিক", "কমার্শিয়াল", "দোকান"],
  ["office", "address", "অফিস", "ঠিকানা"],
  ["contact", "phone", "call", "যোগাযোগ", "ফোন"],
  ["service", "services", "সেবা", "সার্ভিস"],
  ["document", "documents", "paperwork", "কাগজপত্র", "ডকুমেন্ট"],
  ["approval", "rajuk", "অনুমোদন", "রাজউক"],
  ["parking", "পার্কিং"],
  ["quality", "material", "materials", "গুণগত", "মান", "উপকরণ"],
  ["construction", "নির্মাণ"],
  ["experience", "established", "founded", "history", "অভিজ্ঞতা", "প্রতিষ্ঠিত"],
  ["refund", "cancel", "cancellation", "ফেরত", "বাতিল"],
].map((group) => group.map(normalizeText));

/** Words too common here to say anything about which entry is meant. */
const STOP_WORDS = new Set(
  [
    "a an and any are about can city company could did does for from get give have how info",
    "information is it its light limited ltd may me more much my need of on or our please",
    "project projects properties property tell than that the their them there these they this",
    "those to us want was we what when where which who why will with would you your here",
    "আমি আমার আমাদের আপনি আপনার আপনাদের এই এটা এটি সেই কি কী কে কোন কোনো কিভাবে কীভাবে কেমন কত",
    "আছে আছেন হয় হবে করা করে করতে করেন চাই জানতে জানান বলুন সম্পর্কে জন্য থেকে এবং বা ও না যে",
    "সিটি লাইট প্রপার্টিজ প্রপার্টি প্রজেক্ট কোম্পানি লিমিটেড",
  ]
    .join(" ")
    .split(" ")
    .map(normalizeText),
);

const BENGALI = /[\u0980-\u09FF]/;
/** Common case endings, normalised like the text they are cut from. */
const BENGALI_SUFFIX = new RegExp(
  `(${normalizeText("গুলোর|গুলো|গুলি|য়ের|দের|ের|টির|টি|টা|তে|কে|র")})$`,
  "u",
);

const stem = (word: string) => {
  if (BENGALI.test(word)) {
    const root = word.replace(BENGALI_SUFFIX, "");

    return root.length >= 2 ? root : word;
  }

  return word.length > 3 && word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word;
};

/**
 * The ideas in a question, each with every spelling worth looking for. Only
 * letters, marks and digits survive, so no LIKE wildcard can get through.
 */
export const buildConcepts = (question: string): string[][] => {
  const words = normalizeText(question.toLowerCase()).match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
  const concepts = new Map<string, string[]>();

  for (const word of words) {
    if (concepts.size >= MAX_CONCEPTS) {
      break;
    }

    const root = stem(word);

    if (
      STOP_WORDS.has(word) ||
      STOP_WORDS.has(root) ||
      root.length < (BENGALI.test(root) ? 2 : 3)
    ) {
      continue;
    }

    const group = SYNONYMS.find((items) => items.includes(word) || items.includes(root));
    concepts.set(group?.[0] ?? root, group ?? [root]);
  }

  return [...concepts.values()];
};

export type KnowledgeSearchDb = Pick<PrismaClient, "$queryRaw">;

/** One ranked query over published entries. Title and keyword hits count triple. */
export const createKnowledgeSearch =
  (db: KnowledgeSearchDb) =>
  async (question: string): Promise<KnowledgeMatch[]> => {
    const concepts = buildConcepts(question);

    if (concepts.length === 0) {
      return [];
    }

    const scores = concepts.map((variants) => {
      const patterns = Prisma.join(variants.map((variant) => `%${variant}%`));

      return Prisma.sql`(CASE
        WHEN concat_ws(' ', "titleEn", "titleBn", "keywords") ILIKE ANY (ARRAY[${patterns}]) THEN 3
        WHEN concat_ws(' ', "contentEn", "contentBn") ILIKE ANY (ARRAY[${patterns}]) THEN 1
        ELSE 0 END)`;
    });

    return db.$queryRaw<KnowledgeMatch[]>`
      SELECT * FROM (
        SELECT "titleEn", "contentEn", "titleBn", "contentBn", "updatedAt",
               (${Prisma.join(scores, " + ")})::int AS score
        FROM "knowledge_entries"
        WHERE "isPublished"
      ) AS ranked
      WHERE score >= ${MIN_KNOWLEDGE_SCORE}
      ORDER BY score DESC, "updatedAt" DESC
      LIMIT ${MAX_KNOWLEDGE_ENTRIES}`;
  };

export const searchKnowledge = createKnowledgeSearch(prisma);
