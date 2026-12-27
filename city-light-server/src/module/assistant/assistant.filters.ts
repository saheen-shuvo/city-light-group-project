import { DepartmentName, PropertyStatus, PropertyType } from "../../../prisma/generated/prisma/enums";
import type { AssistantFilters, AssistantLocation } from "./assistant.interface";

/**
 * Keyword extraction for the retrieval layer.
 *
 * There is no vector database and no model in this step: the visitor's words
 * are matched against a small, explicit vocabulary, and the result is a set of
 * Prisma filters that the database answers with real rows and real counts.
 */

const normalize = (value: string) => value.toLowerCase().replace(/\s+/g, " ").trim();

/** Whole-word (or whole-phrase) match, so "land" does not match "island". */
const containsPhrase = (text: string, phrase: string) =>
  new RegExp(`(?:^|[^a-z0-9])${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:$|[^a-z0-9])`).test(
    text,
  );

const TYPE_KEYWORDS: Record<string, PropertyType> = {
  residential: PropertyType.RESIDENTIAL,
  apartment: PropertyType.RESIDENTIAL,
  apartments: PropertyType.RESIDENTIAL,
  flat: PropertyType.RESIDENTIAL,
  flats: PropertyType.RESIDENTIAL,
  home: PropertyType.RESIDENTIAL,
  homes: PropertyType.RESIDENTIAL,
  housing: PropertyType.RESIDENTIAL,
  commercial: PropertyType.COMMERCIAL,
  office: PropertyType.COMMERCIAL,
  offices: PropertyType.COMMERCIAL,
  shop: PropertyType.COMMERCIAL,
  shops: PropertyType.COMMERCIAL,
  showroom: PropertyType.COMMERCIAL,
  showrooms: PropertyType.COMMERCIAL,
  land: PropertyType.LAND,
  plot: PropertyType.LAND,
  plots: PropertyType.LAND,
};

const STATUS_KEYWORDS: Record<string, PropertyStatus> = {
  upcoming: PropertyStatus.UPCOMING,
  "coming soon": PropertyStatus.UPCOMING,
  "yet to start": PropertyStatus.UPCOMING,
  "not started": PropertyStatus.UPCOMING,
  ongoing: PropertyStatus.ONGOING,
  "under construction": PropertyStatus.ONGOING,
  "in progress": PropertyStatus.ONGOING,
  constructing: PropertyStatus.ONGOING,
  completed: PropertyStatus.COMPLETED,
  finished: PropertyStatus.COMPLETED,
  ready: PropertyStatus.COMPLETED,
  delivered: PropertyStatus.COMPLETED,
  "handed over": PropertyStatus.COMPLETED,
};

/** Words that carry no search value on their own. */
const STOP_WORDS = new Set([
  "about",
  "address",
  "all",
  "and",
  "any",
  "are",
  "area",
  "areas",
  "available",
  "count",
  "counts",
  "number",
  "numbers",
  "total",
  "totals",
  "location",
  "locations",
  "can",
  "contact",
  "could",
  "details",
  "does",
  "for",
  "from",
  "give",
  "have",
  "hello",
  "here",
  "how",
  "info",
  "information",
  "into",
  "list",
  "many",
  "much",
  "need",
  "please",
  "price",
  "prices",
  "project",
  "projects",
  "properties",
  "property",
  "show",
  "some",
  "tell",
  "that",
  "the",
  "their",
  "there",
  "these",
  "they",
  "this",
  "those",
  "want",
  "what",
  "when",
  "where",
  "which",
  "who",
  "with",
  "would",
  "your",
  "you",
  "list",
  "listing",
  "listings",
  "cost",
  "budget",
  "find",
  "search",
  "look",
  "looking",
  "more",
  "thanks",
  "thank",
  "us",
  "our",
  "we",
  // Words visitors use to ask for a recommendation. They are opinions, not
  // search terms: "best properties in Mirpur" means "properties in Mirpur".
  "best",
  "better",
  "good",
  "great",
  "nice",
  "top",
  "popular",
  "famous",
  "recommend",
  "recommended",
  "recommendation",
  "recommendations",
  "suggest",
  "suggestion",
  "suggestions",
  "option",
  "options",
  "choice",
  "choices",
  "premium",
  "luxury",
  "luxurious",
  "affordable",
  "cheap",
  "modern",
  "ideal",
  "suitable",
  "quality",
]);

/**
 * Words that trigger the people query. Checked as whole words/phrases.
 */
const PEOPLE_KEYWORDS = [
  "chairman",
  "chairperson",
  "chair",
  "director",
  "directors",
  "leadership",
  "leader",
  "leaders",
  "management",
  "md",
  "managing director",
  "staff",
  "employee",
  "employees",
  "team",
  "member",
  "members",
  "people",
  "founder",
  "colleague",
  "colleagues",
  "person",
  "persons",
  "who",
  "who is",
  // Bangla (the site has an /bn locale)
  "চেয়ারম্যান",
  "পরিচালক",
  "ডিরেক্টর",
  "স্টাফ",
  "কর্মী",
  "কর্মচারী",
  "টিম",
  "ম্যানেজিং",
  "এমডি",
  "কর্মদল",
];

export const detectType = (question: string): PropertyType | undefined => {
  const text = normalize(question);

  for (const [keyword, type] of Object.entries(TYPE_KEYWORDS)) {
    if (containsPhrase(text, keyword)) {
      return type;
    }
  }

  return undefined;
};

export const detectStatus = (question: string): PropertyStatus | undefined => {
  const text = normalize(question);

  for (const [keyword, status] of Object.entries(STATUS_KEYWORDS)) {
    if (containsPhrase(text, keyword)) {
      return status;
    }
  }

  return undefined;
};

/**
 * Matches the question against the locations stored in the database, so a new
 * location added by an admin becomes searchable without a code change.
 * Returns every match (longest match wins per location) — a question naming
 * two areas filters by both.
 */
/**
 * Every name a visitor might use for a location: the full stored values plus
 * their meaningful words, so "Mirpur" still matches "Pallabi, Mirpur-12".
 */
const locationCandidates = (location: AssistantLocation): string[] => {
  const full = [location.name, location.slug.replace(/-/g, " "), location.area, location.city]
    .filter((value): value is string => Boolean(value && value.trim()))
    .map(normalize);

  const words = full
    .flatMap((value) => value.split(/[,\s]+/))
    .flatMap((word) => word.split("-"))
    .map((word) => word.trim())
    .filter((word) => word.length >= 3 && !/^\d+$/.test(word));

  return [...new Set([...full, ...words])];
};

export const detectLocations = (
  question: string,
  locations: AssistantLocation[],
): AssistantLocation[] => {
  const text = normalize(question);

  return locations.filter((location) =>
    locationCandidates(location).some((candidate) => containsPhrase(text, candidate)),
  );
};

/**
 * Left-over words used for free-text search. Keyword words, stop words and
 * location names are removed so the search does not contradict the filters.
 */
export const extractSearchTerms = (
  question: string,
  locations: AssistantLocation[],
): string[] => {
  const keywordWords = new Set([
    ...Object.keys(TYPE_KEYWORDS).flatMap((keyword) => keyword.split(" ")),
    ...Object.keys(STATUS_KEYWORDS).flatMap((keyword) => keyword.split(" ")),
  ]);

  const locationWords = new Set(
    locations
      .flatMap((location) => [location.name, location.area, location.city, location.slug])
      .filter((value): value is string => Boolean(value))
      .flatMap((value) => normalize(value).split(/[,\s]+/))
      .flatMap((word) => word.split("-"))
      .filter(Boolean),
  );

  const terms = normalize(question)
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .map((word) => word.trim())
    .filter(
      (word) =>
        word.length >= 4 &&
        !STOP_WORDS.has(word) &&
        !keywordWords.has(word) &&
        !locationWords.has(word),
    );

  return [...new Set(terms)].slice(0, 3);
};

/**
 * Questions about the company itself (contact details, history, motto).
 * These must not be turned into property filters — "office" in "your office
 * address" is not a COMMERCIAL listing, and words like "phone" are not
 * property search terms.
 */
const COMPANY_KEYWORDS = [
  "contact",
  "phone",
  "phone number",
  "telephone",
  "mobile",
  "email",
  "e-mail",
  "whatsapp",
  "your office",
  "office address",
  "office phone",
  "head office",
  "corporate office",
  "office hours",
  "website",
  "founded",
  "established",
  "motto",
  "vision",
  "about the company",
  "about your company",
  "company profile",
  "your company",
  "who are you",
];

export const isCompanyQuestion = (question: string) => {
  const text = normalize(question);
  return COMPANY_KEYWORDS.some((keyword) => containsPhrase(text, keyword));
};

export const buildPropertyFilters = (
  question: string,
  locations: AssistantLocation[],
): AssistantFilters => {
  const matchedLocations = detectLocations(question, locations);

  return {
    locationSlugs: [...new Set(matchedLocations.map((location) => location.slug))],
    // A contact question must not become a commercial-property search.
    type: isCompanyQuestion(question) ? undefined : detectType(question),
    status: detectStatus(question),
    searchTerms: extractSearchTerms(question, locations),
  };
};

export const isPeopleQuestion = (question: string) => {
  const text = normalize(question);
  return PEOPLE_KEYWORDS.some((keyword) => containsPhrase(text, keyword));
};

/** Department names a visitor may ask for. "staff" is deliberately absent:
 *  in a question it means the whole team, not the STAFF department. */
const DEPARTMENT_KEYWORDS: Record<string, DepartmentName> = {
  finance: DepartmentName.FINANCE,
  financial: DepartmentName.FINANCE,
  "finance department": DepartmentName.FINANCE,
  "finance team": DepartmentName.FINANCE,
  accounts: DepartmentName.ACCOUNTS,
  accounting: DepartmentName.ACCOUNTS,
  accountant: DepartmentName.ACCOUNTS,
  accountants: DepartmentName.ACCOUNTS,
  "accounts department": DepartmentName.ACCOUNTS,
  "accounts team": DepartmentName.ACCOUNTS,
  "it department": DepartmentName.IT,
  "it team": DepartmentName.IT,
  "information technology": DepartmentName.IT,
};

export const detectDepartment = (question: string): DepartmentName | undefined => {
  const text = normalize(question);

  for (const [keyword, department] of Object.entries(DEPARTMENT_KEYWORDS)) {
    if (containsPhrase(text, keyword)) {
      return department;
    }
  }

  return undefined;
};

/** "who is the finance head", "who leads accounts" … */
const MANAGER_KEYWORDS = [
  "head",
  "head of",
  "manager",
  "managers",
  "in charge",
  "chief",
  "lead",
  "leads",
  "leader of",
  "runs",
];

export const asksForManager = (question: string) => {
  const text = normalize(question);
  return MANAGER_KEYWORDS.some((keyword) => containsPhrase(text, keyword));
};
