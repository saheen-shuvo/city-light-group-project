export type ChatRole = "user" | "assistant";

export type ChatLanguage = "en" | "bn";

export type ChatPropertyCard = {
  slug: string;
  title: string;
  summary: string;
  price: string;
  match?: { exact: boolean; label: string };
};

export type ChatAction = {
  kind: "enquire" | "visit" | "consult" | "browse" | "landowner" | "support";
  label: string;
  slug?: string;
};

export type LeadRequestPayload = {
  type:
    | "PROPERTY_ENQUIRY"
    | "SITE_VISIT"
    | "CONSULTATION"
    | "LANDOWNER"
    | "SUPPORT";
  propertySlug?: string;
  message?: string;
  preferredDate?: string;
  consent: true;
  consentVersion: string;
  locale: ChatLanguage;
};

export type LeadReceipt = { confirmation: string; phone: string };

/** One previous turn sent to the backend for continuity (max 6). */
export type ChatHistoryMessage = {
  role: ChatRole;
  content: string;
  /** Returned with each answer; the backend ignores unsigned assistant turns. */
  signature?: string;
  /** Restored with saved history; never sent back. */
  cards?: ChatPropertyCard[];
  actions?: ChatAction[];
};

export type ChatRequest = {
  message: string;
  locale?: ChatLanguage;
  history?: ChatHistoryMessage[];
  /** Property page the visitor is on; the server checks it. */
  projectSlug?: string;
};

export type ChatAnswer = {
  answer: string;
  signature: string;
  language: ChatLanguage;
  /** True when the backend had no data and replied with the office phone. */
  fallback: boolean;
  sources: string[];
  cards?: ChatPropertyCard[];
  actions?: ChatAction[];
  /** Name of the assistant (the engine behind it is never exposed). */
  assistant: string;
};

export interface ChatResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: ChatAnswer;
}

/** Pre-chat form, mirrors chat.session.validation.ts. */
export type ChatRegistration = {
  name: string;
  phone: string;
  email?: string;
  consent: true;
  locale: ChatLanguage;
};
