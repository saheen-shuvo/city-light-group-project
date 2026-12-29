import { apiClient, apiGet, apiPost } from "@/lib/api-client";
import { endpoints } from "@/lib/endpoints";

export type ChatVisitor = {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  createdAt: string;
  lastActivityAt: string;
};

export type ChatOverview = {
  totalVisitors: number;
  newToday: number;
  activeSessions: number;
  unreadLeads: number;
  recent: ChatVisitor[];
  retentionDays: number;
  sessionDays: number;
};

export type ChatVisitorFilters = {
  page: number;
  limit: number;
  search?: string;
};

export async function getChatOverview() {
  const response = await apiGet<{ data: ChatOverview }>(
    endpoints.admin.chat.overview,
  );

  return response.data;
}

export async function searchChatVisitors(filters: ChatVisitorFilters) {
  // Sent in the body so names and numbers stay out of URL logs.
  const response = await apiPost<{
    data: ChatVisitor[];
    meta: { page: number; limit: number; total: number; totalPages: number };
  }>(endpoints.admin.chat.search, filters);

  return { visitors: response.data, meta: response.meta };
}

export async function deleteChatVisitor(id: string) {
  await apiClient.delete(endpoints.admin.chat.byId(id));
}

export async function cleanUpChatData() {
  const response = await apiPost<{
    data: { sessions: number; visitors: number; leads: number };
  }>(endpoints.admin.chat.cleanup, {});

  return response.data;
}

type Ranked = { name: string; count: number };

export type ChatAnalytics = {
  from: string;
  to: string;
  visitors: number;
  convertedVisitors: number;
  conversations: number;
  answers: number;
  leads: number;
  fallbacks: number;
  unanswered: number;
  aiCalls: number;
  averageResponseMs: number | null;
  responseTimes: Partial<Record<"lt500" | "lt2000" | "lt5000" | "gte5000", number>>;
  leadTypes: { key: string; count: number }[];
  leadStatuses: { key: string; count: number }[];
  locations: Ranked[];
  projects: Ranked[];
  questions: { question: string; count: number }[];
  daily: { day: string; conversations: number; answers: number; leads: number }[];
};

export async function getChatAnalytics(range: { from: string; to: string }) {
  const response = await apiGet<{ data: ChatAnalytics }>(
    endpoints.admin.chat.analytics,
    { params: range },
  );

  return response.data;
}
