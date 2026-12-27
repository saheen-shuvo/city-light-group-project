export type ChatRole = "user" | "assistant";

export type ChatLanguage = "en" | "bn";

/** One previous turn sent to the backend for continuity (max 6). */
export type ChatHistoryMessage = {
  role: ChatRole;
  content: string;
};

export type ChatRequest = {
  message: string;
  locale?: ChatLanguage;
  history?: ChatHistoryMessage[];
};

export type ChatAnswer = {
  answer: string;
  language: ChatLanguage;
  /** True when the backend had no data and replied with the office phone. */
  fallback: boolean;
  sources: string[];
  /** Name of the assistant (the engine behind it is never exposed). */
  assistant: string;
};

export interface ChatResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: ChatAnswer;
}
