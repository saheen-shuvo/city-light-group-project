import type {
  AssistantAnswer,
  AssistantCompanyItem,
  AssistantCurrentProject,
} from "../assistant/assistant.interface";
import type { ChatMemory } from "./chat.memory";
import { ASSISTANT_NAME, type ChatLanguage } from "./chat.prompt";
import type { FactField } from "./chat.understanding";

/** Answers written straight from stored data: exact, instant and free. */

export const greetingReply = (language: ChatLanguage) =>
  language === "bn"
    ? `আসসালামু আলাইকুম! আমি ${ASSISTANT_NAME}। আমাদের প্রজেক্ট, মূল্য বা যোগাযোগ সম্পর্কে জিজ্ঞাসা করুন।`
    : `Hello! I am ${ASSISTANT_NAME}. Ask me about our projects, prices or how to reach us.`;

export const thanksReply = (language: ChatLanguage) =>
  language === "bn"
    ? "আপনাকেও ধন্যবাদ! আর কিছু জানতে চাইলে লিখুন।"
    : "You are welcome! Ask me if there is anything else.";

export const resetReply = (language: ChatLanguage) =>
  language === "bn"
    ? "ঠিক আছে, আগের পছন্দগুলো মুছে দিয়েছি। কী খুঁজছেন?"
    : "Done, I have cleared your earlier preferences. What are you looking for?";

export const contactReply = (
  company: AssistantCompanyItem | null,
  language: ChatLanguage,
  phone: string,
) => {
  const bn = language === "bn";
  const parts = [
    company?.address && (bn ? `অফিস: ${company.address}।` : `Office: ${company.address}.`),
    bn
      ? `ফোন: ${company?.phones.join(", ") || phone}।`
      : `Phone: ${company?.phones.join(", ") || phone}.`,
    company?.email && (bn ? `ইমেইল: ${company.email}` : `Email: ${company.email}`),
  ];

  return parts.filter(Boolean).join(" ");
};

export const STATUS = {
  UPCOMING: { en: "upcoming", bn: "আসন্ন" },
  ONGOING: { en: "ongoing", bn: "চলমান" },
  COMPLETED: { en: "completed", bn: "সম্পন্ন" },
} as const;

export const formatPrice = (value: unknown, language: ChatLanguage): string | null => {
  const amount = Number(value);
  if (!value || !Number.isFinite(amount)) return null;

  const grouped = new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en-IN", {
    maximumFractionDigits: 0,
  }).format(amount);

  return language === "bn" ? `${grouped} টাকা` : `BDT ${grouped}`;
};

/** The filters in words, so the visitor can see what was applied and correct it. */
export const describeFilters = (
  memory: ChatMemory,
  language: ChatLanguage,
  locationNames: Map<string, string>,
): string => {
  const bn = language === "bn";
  const parts = [
    memory.status && STATUS[memory.status][language],
    memory.type &&
      (bn
        ? { RESIDENTIAL: "আবাসিক", COMMERCIAL: "বাণিজ্যিক", LAND: "জমি" }[memory.type]
        : memory.type.toLowerCase()),
    memory.bedrooms && (bn ? `${memory.bedrooms} বেডরুম` : `${memory.bedrooms} bedrooms`),
    memory.locations.map((slug) => locationNames.get(slug) ?? slug).join(", "),
    memory.minPrice && `${bn ? "ন্যূনতম" : "from"} ${formatPrice(memory.minPrice, language)}`,
    memory.maxPrice && `${bn ? "সর্বোচ্চ" : "up to"} ${formatPrice(memory.maxPrice, language)}`,
    (memory.minArea || memory.maxArea) &&
      `${[memory.minArea, memory.maxArea].filter(Boolean).join("–")} sqft`,
  ].filter(Boolean);

  return parts.length > 0 ? ` (${parts.join(", ")})` : "";
};

export const listReply = (
  context: AssistantAnswer,
  language: ChatLanguage,
  filters: string,
  countOnly: boolean,
): string => {
  const bn = language === "bn";
  const { total, items, byStatus } = context.properties;
  const summary = bn
    ? `${total}টি প্রজেক্ট পাওয়া গেছে${filters}।`
    : `${total} ${total === 1 ? "project matches" : "projects match"}${filters}.`;

  if (countOnly) {
    const split = bn
      ? `চলমান ${byStatus.ONGOING}, সম্পন্ন ${byStatus.COMPLETED}, আসন্ন ${byStatus.UPCOMING}।`
      : `Ongoing ${byStatus.ONGOING}, completed ${byStatus.COMPLETED}, upcoming ${byStatus.UPCOMING}.`;

    return `${summary} ${split}`;
  }

  const lines = items.slice(0, 5).map((item, index) => {
    const price = formatPrice(item.price, language);
    const detail = [
      STATUS[item.status][language],
      item.location.name,
      item.bedrooms && (bn ? `${item.bedrooms} বেডরুম` : `${item.bedrooms} bed`),
      price,
    ].filter(Boolean);

    return `${index + 1}. ${item.title} — ${detail.join(", ")}`;
  });

  return [summary, ...lines].join("\n");
};

const LABELS: Record<FactField, { en: string; bn: string }> = {
  price: { en: "price", bn: "মূল্য" },
  size: { en: "size", bn: "আয়তন" },
  bedrooms: { en: "bedrooms", bn: "বেডরুম" },
  bathrooms: { en: "bathrooms", bn: "বাথরুম" },
  address: { en: "address", bn: "ঠিকানা" },
  status: { en: "status", bn: "অবস্থা" },
  completion: { en: "completion", bn: "সমাপ্তি" },
  parking: { en: "parking spaces", bn: "পার্কিং" },
  lift: { en: "lifts", bn: "লিফট" },
  units: { en: "total units", bn: "মোট ইউনিট" },
  floors: { en: "floors", bn: "তলা" },
};

export const factReply = (
  project: AssistantCurrentProject,
  fields: FactField[],
  language: ChatLanguage,
  phone: string,
): string => {
  const item = project.property;
  const values: Record<FactField, unknown> = {
    price: formatPrice(item.price, language),
    size: item.area && `${Number(item.area)} sqft`,
    bedrooms: item.bedrooms,
    bathrooms: item.bathrooms,
    address: item.address,
    status: STATUS[item.status][language],
    completion: item.completionDate && new Date(item.completionDate).getFullYear(),
    parking: item.parkingCount,
    lift: item.liftCount,
    units: item.totalUnits,
    floors: item.totalFloors,
  };
  const bn = language === "bn";
  const lines = fields.map((field) =>
    values[field]
      ? `${LABELS[field][language]}: ${values[field]}`
      : bn
        ? `${LABELS[field].bn}: তথ্যটি তালিকাভুক্ত নেই, কল করুন ${phone}`
        : `${LABELS[field].en}: not listed, please call ${phone}`,
  );

  return `${item.title} — ${lines.join("; ")}${bn ? "।" : "."}`;
};
