import type { PropertyStatus, PropertyType } from "../../../prisma/generated/prisma/enums";
import { detectStatus, detectType, isPeopleQuestion } from "../assistant/assistant.filters";

/**
 * Rule-based reading of a question in English, Bangla or Banglish (Bangla typed
 * in Latin letters). No model is involved. Words are first mapped onto one
 * English vocabulary, which the retrieval filters already understand.
 */

export type Intent =
  | "greeting"
  | "thanks"
  | "reset"
  | "contact"
  | "people"
  | "count"
  | "search"
  | "fact"
  | "compare"
  | "enquire"
  | "open";

export type FactField =
  | "price"
  | "size"
  | "bedrooms"
  | "bathrooms"
  | "address"
  | "status"
  | "completion"
  | "parking"
  | "lift"
  | "units"
  | "floors";

export type Slots = {
  type?: PropertyType;
  status?: PropertyStatus;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  bedrooms?: number;
};

export type Understanding = {
  /** The question in the shared English vocabulary. */
  text: string;
  words: string[];
  slots: Slots;
  /** Words that mean "forget this preference". */
  clear: ("location" | "budget" | "type" | "status" | "size" | "bedrooms")[];
  factFields: FactField[];
  /** 0-based position in the last list shown, e.g. "the second one". */
  ordinal?: number;
  /** "this one", "it", "there", "eta", "এটা". */
  refersBack: boolean;
};

/** Phrase replacements, applied before single words. */
const PHRASES: [string, string][] = [
  ["যে কোনো", "any"],
  ["যেকোনো", "any"],
  ["je kono", "any"],
  ["square feet", "sqft"],
  ["square foot", "sqft"],
  ["sq ft", "sqft"],
  ["স্কয়ার ফিট", "sqft"],
  ["স্কয়ার ফুট", "sqft"],
  ["বর্গ ফুট", "sqft"],
  ["coming soon", "upcoming"],
  ["under construction", "ongoing"],
  ["কাজ চলছে", "ongoing"],
  ["kaj cholche", "ongoing"],
  ["how much", "price"],
  ["koto taka", "price"],
  ["কত টাকা", "price"],
  ["how big", "size"],
  ["ar moddhe", "under"],
  ["er moddhe", "under"],
  ["এর মধ্যে", "under"],
  ["er bhitor", "under"],
  ["less than", "under"],
  ["up to", "under"],
  ["more than", "above"],
  ["start over", "reset"],
  ["নতুন করে", "reset"],
  ["assalamu alaikum", "hello"],
  ["আসসালামু আলাইকুম", "hello"],
  ["good morning", "hello"],
  ["good evening", "hello"],
  ["thank you", "thanks"],
  ["office space", "commercial"],
  ["dekhte jete", "visit"],
  ["দেখতে যেতে", "visit"],
];

const WORDS: Record<string, string> = {};
const alias = (english: string, others: string) => {
  for (const other of others.split(" ")) {
    WORDS[other.normalize("NFC")] = english;
  }
};

alias("hello", "hi hey salam হ্যালো হাই সালাম নমস্কার helo hlw");
alias("thanks", "thank dhonnobad dhonyobad ধন্যবাদ thx");
alias("flat", "ফ্ল্যাট ফ্লাট flats apartment apartments অ্যাপার্টমেন্ট basha বাসা");
alias("commercial", "বাণিজ্যিক কমার্শিয়াল shop shops দোকান showroom showrooms");
alias("land", "জমি প্লট jomi plot plots");
alias("ongoing", "চলমান cholche choltese cholomaan cholman chalu running");
alias("completed", "সম্পন্ন রেডি ready sompurno somponno complete finished");
alias("upcoming", "আসন্ন আগামী asonno ashonno");
alias("project", "projects প্রজেক্ট প্রকল্প property properties প্রপার্টি");
alias("price", "দাম মূল্য dam daam mullo cost rate প্রাইস");
alias("size", "সাইজ আয়তন ayoton area");
alias("bedroom", "bedrooms bed beds বেডরুম বেড bhk");
alias("bathroom", "bathrooms bath বাথরুম");
alias("address", "ঠিকানা thikana location কোথায় kothay কোথায় where");
alias("phone", "ফোন নম্বর number mobile মোবাইল কল call contact যোগাযোগ jogajog");
alias("email", "ইমেইল mail");
alias("office", "অফিস");
alias("how_many", "কয়টি কয়টা কতটি কতগুলো koyta koiti koyti kotogulo");
alias("lakh", "lac lacs lakhs লাখ লক্ষ");
alias("crore", "koti cr crores কোটি");
alias("under", "মধ্যে ভিতরে moddhe bhitore niche নিচে below within max maximum");
alias("above", "উপরে বেশি upore beshi over minimum min");
alias("budget", "বাজেট bajet");
alias("this", "eta এটা এটি ei এই it its ota ওটা সেটা seta");
alias("second", "2nd দ্বিতীয় ditio ditiyo dwitiyo");
alias("first", "1st প্রথম prothom");
alias("third", "3rd তৃতীয় tritio");
alias("parking", "পার্কিং");
alias("lift", "লিফট lifts elevator");
alias("floor", "floors তলা tola");
alias("unit", "units ইউনিট");
alias("handover", "হস্তান্তর completion");
alias("any", "anywhere");
alias("compare", "comparison versus vs better difference তুলনা tulona parthokko পার্থক্য");
alias("visit", "ভিজিট vizit");
alias("consultation", "পরামর্শ poramorsho");
alias("interested", "আগ্রহী agrohi");
alias("recommend", "recommendation recommendations suggest suggestion সাজেস্ট");
alias("reset", "রিসেট");
// Areas, so a Bangla or Banglish spelling matches the stored English name.
alias("mirpur", "মিরপুর mirpure");
alias("pallabi", "পল্লবী পল্লবি");
alias("uttara", "উত্তরা uttaray");
alias("gulshan", "গুলশান gulshane");
alias("banani", "বনানী বনানি");
alias("dhanmondi", "ধানমন্ডি dhanmondite");
alias("bashundhara", "বসুন্ধরা bosundhora");
alias("purbachal", "পূর্বাচল purbachole");

/** Bangla case endings glued onto a word: "মিরপুরে", "ফ্ল্যাটের". */
const SUFFIX = new RegExp(`(${"গুলোর|গুলো|গুলি|য়ের|ের|তে|টির|টি|টা|য়|ে|র".normalize("NFC")})$`, "u");
const BENGALI_DIGITS = "০১২৩৪৫৬৭৮৯";

const translate = (word: string): string => {
  const direct = WORDS[word];
  if (direct) {
    return direct;
  }

  const root = word.replace(SUFFIX, "");

  return WORDS[root] ?? word;
};

export const normalizeQuestion = (question: string): string => {
  let text = ` ${question
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\u200c\u200d]/g, "")
    .replace(/[০-৯]/g, (digit) => String(BENGALI_DIGITS.indexOf(digit)))
    .replace(/(\d),(?=\d)/g, "$1")
    .replace(/[^\p{L}\p{M}\p{N}.\-]+/gu, " ")
    .replace(/\.(?!\d)/g, " ")
    // "80lakh" and "3bed" are two words each.
    .replace(/(\d)(?=[\p{L}])/gu, "$1 ")} `;

  for (const [from, to] of PHRASES) {
    text = text.replaceAll(` ${from.normalize("NFC")} `, ` ${to} `);
  }

  return text.trim().split(/\s+/).filter(Boolean).map(translate).join(" ");
};

const UNIT: Record<string, number> = { lakh: 100_000, crore: 10_000_000, taka: 1, tk: 1, bdt: 1 };
const AMOUNT = /(\d+(?:\.\d+)?)(?:\s*(?:-|to|theke|থেকে)\s*(\d+(?:\.\d+)?))?\s*(lakh|crore|taka|tk|bdt)\b/g;
const AREA = /(\d{3,5})\s*(?:sqft|sft)\b/;

const budgetSlots = (text: string): Slots => {
  const slots: Slots = {};

  for (const match of text.matchAll(AMOUNT)) {
    const unit = UNIT[match[3] as string] as number;
    const first = Number(match[1]) * unit;
    const second = match[2] ? Number(match[2]) * unit : undefined;
    const around = text.slice(Math.max(0, match.index - 15), match.index + match[0].length + 15);

    if (second !== undefined) {
      slots.minPrice = Math.min(first, second);
      slots.maxPrice = Math.max(first, second);
    } else if (/\babove\b/.test(around)) {
      slots.minPrice = first;
    } else {
      // A stated budget is a ceiling.
      slots.maxPrice = first;
    }
  }

  return slots;
};

const areaSlots = (text: string): Slots => {
  const match = text.match(AREA);
  if (!match) {
    return {};
  }

  const size = Number(match[1]);
  if (new RegExp(`above ${size}|${size} (?:sqft|sft) above`).test(text)) {
    return { minArea: size };
  }
  if (new RegExp(`under ${size}|${size} (?:sqft|sft) under`).test(text)) {
    return { maxArea: size };
  }

  return { minArea: Math.round(size * 0.9), maxArea: Math.round(size * 1.1) };
};

const FACTS: Record<string, FactField> = {
  price: "price",
  size: "size",
  sqft: "size",
  bedroom: "bedrooms",
  bathroom: "bathrooms",
  address: "address",
  status: "status",
  handover: "completion",
  parking: "parking",
  lift: "lift",
  unit: "units",
  floor: "floors",
};

const CLEARABLE = {
  location: "location",
  area: "location",
  address: "location",
  budget: "budget",
  price: "budget",
  type: "type",
  status: "status",
  size: "size",
  bedroom: "bedrooms",
} as const;

export const understand = (question: string): Understanding => {
  const text = normalizeQuestion(question);
  const words = text.split(" ").filter(Boolean);
  const bedrooms = text.match(/\b([1-9])\s*(?:bedroom|room)/);

  const slots: Slots = {
    // "our office" is the company, not a search for office space.
    type: detectType(text.replace(/\boffice\b/g, " ")),
    status: detectStatus(text),
    ...budgetSlots(text),
    ...areaSlots(text),
    ...(bedrooms ? { bedrooms: Number(bedrooms[1]) } : {}),
  };

  // "any location", "no budget limit", "budget does not matter".
  const clear = Object.entries(CLEARABLE)
    .filter(([word]) =>
      new RegExp(`\\b(?:any|no) ${word}\\b|\\b${word} (?:any|doesn t matter|does not matter)\\b`).test(
        text,
      ),
    )
    .map(([, key]) => key);

  // "any location" drops a preference; it does not ask for an address.
  const factFields = [
    ...new Set(
      words
        .filter((word) => !clear.includes(CLEARABLE[word as keyof typeof CLEARABLE]))
        .map((word) => FACTS[word])
        .filter(Boolean),
    ),
  ] as FactField[];
  const ordinals = ["first", "second", "third"];
  const ordinal = ordinals.findIndex((word) => words.includes(word));

  return {
    text,
    words,
    slots,
    clear,
    factFields,
    ...(ordinal >= 0 ? { ordinal } : {}),
    // "is there a ..." does not point back at anything.
    refersBack: /\b(?:this|that one|here|eta|ota)\b|(?<!\b(?:is|are) )\bthere\b/.test(text),
  };
};

/** Words that add nothing once filters, places and fields are understood. */
const FILLER = new Set(
  (
    "a an the is are was be do does did you your we our i me my have has there any all of in at on " +
    "for to and or with please show list find want need looking look see give tell which what " +
    "available one ones some more also about can could would like project flat commercial land " +
    "ongoing completed upcoming bedroom bathroom room lakh crore taka tk bdt under above budget " +
    "sqft sft size price address status total how_many how many count number this that it here " +
    "handover parking lift floor unit second first third actually instead now then ok okay " +
    "what which how much den din koi location budget type no doesn t matter " +
    "korun koren korben করুন করেন ache ase achhe asey chai lagbe dekhan dekhao dekhte bolen bolun janan jante e er te ta ti ar r " +
    "amar ami apnader apnar ki koto kon gula gulo theke jonno hobe moddhe " +
    "আছে আছেন চাই লাগবে দেখান দেখাও বলুন জানান জানতে আমার আমি আপনাদের আপনার কি কী কত কোন গুলো থেকে জন্য " +
    "হবে এবং বা ও টাকা টাকার"
  )
    .normalize("NFC")
    .split(" "),
);

/** Whatever the rules could not account for. Empty means fully understood. */
export const unexplainedWords = (understanding: Understanding, placeWords: Set<string>): string[] =>
  understanding.words.filter(
    (word) => !FILLER.has(word) && !placeWords.has(word) && !/^\d+(\.\d+)?$|^-$/.test(word),
  );

const GREETING_WORDS = new Set(["hello", "there", "kemon", "acho", "achen", "আছেন", "কেমন"]);
const THANKS_WORDS = new Set(["thanks", "you", "so", "much", "ok", "okay", "great", "অনেক"]);
const CONTACT_WORDS = new Set(["phone", "email", "office", "address"]);

/** Words a comparison may carry besides "compare". */
/** "How do I book?" asks about the process; the knowledge base answers that. */
const HOW = new Set("how kivabe kibhabe কিভাবে কীভাবে".normalize("NFC").split(" "));
const COMPARE_EXTRAS = new Set(
  "compare these them two both between konta kon duita dui কোনটা দুটো দুটি".normalize("NFC").split(" "),
);
const ENQUIRY_WORDS = ["visit", "consultation", "interested", "enquiry", "inquiry", "book"];
const ENQUIRY_EXTRAS = new Set(
  [...ENQUIRY_WORDS, ..."site schedule arrange request booking korte korbo jete করতে যেতে করব সাইট in".split(" ")].map(
    (word) => word.normalize("NFC"),
  ),
);
/**
 * Ignored only beside a stated requirement: on their own, "a good area for a
 * family?" is a real question for the model.
 */
const BUYING = new Set(
  "recommend buy purchase kinte kinbo কিনতে কিনব chacchi chachchi family good best option options new nice am m poribar পরিবার"
    .normalize("NFC")
    .split(" "),
);

/* Read from the shared vocabulary, where "call" is "phone" and "jomi" is "land". */
const SUPPORT =
  /\b(?:phone (?:me|back)|amake phone|আমাকে phone|human|real person|agent|representative|customer (?:support|care|service)|talk to (?:someone|somebody|a person)|complain|complaint|ovijog|manush er sathe)\b|অভিযোগ|মানুষের সাথে/u;
const LANDOWNER =
  /\b(?:my land|i (?:have|own) (?:a |some )?(?:\d+ katha (?:of )?)?land|land ?owner|joint venture|partnership|land sharing|land dite)\b|(?:\bamar|আমার) (?:(?!budget|বাজেট)\S+ ){0,3}?land (?:ache|আছে)/u;

/** A request for a person, or an offer of land. Both go to the team. */
export const detectHandover = (understanding: Understanding): "support" | "landowner" | null => {
  const { text, words } = understanding;

  if (SUPPORT.test(text)) return "support";
  // "How does a land partnership work?" is a question, not an offer.
  const asks = words.some((word) => HOW.has(word) || word === "what" || word === "কী");

  return !asks && LANDOWNER.test(text) ? "landowner" : null;
};

export const detectIntent = (
  understanding: Understanding,
  question: string,
  unexplained: string[],
): Intent => {
  const { words, slots, factFields, text } = understanding;
  const only = (set: Set<string>) => words.length > 0 && words.every((word) => set.has(word));

  if (words.includes("hello") && only(GREETING_WORDS)) return "greeting";
  if (words.includes("thanks") && only(THANKS_WORDS)) return "thanks";
  if (words.includes("reset") && words.length <= 3) return "reset";

  const asksContact =
    (words.some((word) => word === "phone" || word === "email" || word === "office") ||
      // "your address" is ours; a bare "address?" is about a project.
      (words.includes("address") && (words.includes("your") || words.includes("apnader")))) &&
    !slots.type;
  if (asksContact && unexplained.every((word) => CONTACT_WORDS.has(word))) return "contact";

  // People and departments go to the model, which reads titles and positions.
  if (isPeopleQuestion(question) || isPeopleQuestion(text)) return "people";

  if (words.includes("compare") && unexplained.every((word) => COMPARE_EXTRAS.has(word))) {
    return "compare";
  }
  if (
    words.some((word) => ENQUIRY_WORDS.includes(word)) &&
    !words.some((word) => HOW.has(word)) &&
    unexplained.every((word) => ENQUIRY_EXTRAS.has(word) || BUYING.has(word))
  ) {
    return "enquire";
  }

  const stated = Object.values(slots).some((value) => value !== undefined);
  const asksToRecommend = words.includes("recommend");
  // "3 bed" or "under 2 crore" states a requirement; it does not ask for a value.
  const given: Partial<Record<FactField, unknown>> = {
    bedrooms: slots.bedrooms,
    size: slots.minArea ?? slots.maxArea,
    price: slots.minPrice ?? slots.maxPrice,
  };
  const asksAFact = factFields.some((field) => given[field] === undefined);
  const left =
    (stated || asksToRecommend) && !asksAFact && !words.some((word) => HOW.has(word))
      ? unexplained.filter((word) => !BUYING.has(word))
      : unexplained;

  // Anything with words left over is an open question for the model.
  if (left.length > 0) return "open";
  if (asksToRecommend) return "search";

  if (understanding.clear.length > 0) return "search";
  if (words.includes("how_many") || /\b(?:how many|total number)\b/.test(text)) return "count";
  if (factFields.length > 0 && !slots.maxPrice && !slots.minPrice) return "fact";
  if (Object.values(slots).some((value) => value !== undefined) || words.includes("project")) {
    return "search";
  }

  return "open";
};
