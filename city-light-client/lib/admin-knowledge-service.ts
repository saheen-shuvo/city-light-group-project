import { apiClient, apiGet, apiPost } from "@/lib/api-client";
import { endpoints } from "@/lib/endpoints";

export const knowledgeCategories = [
  { value: "FAQ", label: "FAQ" },
  { value: "SERVICE", label: "Service" },
  { value: "PROCESS", label: "Process" },
  { value: "POLICY", label: "Policy" },
  { value: "CONTACT", label: "Contact" },
  { value: "COMPANY", label: "Company" },
  { value: "OTHER", label: "Other" },
] as const;

export type KnowledgeCategory = (typeof knowledgeCategories)[number]["value"];

export type KnowledgeContent = {
  category: KnowledgeCategory;
  titleEn: string | null;
  contentEn: string | null;
  titleBn: string | null;
  contentBn: string | null;
  keywords: string | null;
  isPublished: boolean;
};

export type KnowledgeEntry = KnowledgeContent & {
  id: string;
  updatedAt: string;
};

export type KnowledgeFilters = {
  page: number;
  limit: number;
  search?: string;
  category?: KnowledgeCategory;
  status?: "published" | "draft";
};

export async function getKnowledgeEntries(filters: KnowledgeFilters) {
  const response = await apiGet<{
    data: KnowledgeEntry[];
    meta: { page: number; limit: number; total: number; totalPages: number };
  }>(endpoints.admin.chat.knowledge, { params: filters });

  return { entries: response.data, meta: response.meta };
}

/** Creates a new entry, or replaces the one with `id`. */
export async function saveKnowledgeEntry({
  id,
  content,
}: {
  id?: string;
  content: KnowledgeContent;
}) {
  if (id) {
    await apiClient.patch(endpoints.admin.chat.knowledgeById(id), content);
  } else {
    await apiPost(endpoints.admin.chat.knowledge, content);
  }
}

export async function setKnowledgePublished({
  id,
  isPublished,
}: {
  id: string;
  isPublished: boolean;
}) {
  await apiClient.patch(endpoints.admin.chat.knowledgeById(id), {
    isPublished,
  });
}

export async function deleteKnowledgeEntry(id: string) {
  await apiClient.delete(endpoints.admin.chat.knowledgeById(id));
}

/**
 * Copies the website FAQ (both languages) into unpublished entries, so it can
 * be reviewed rather than retyped. The message files are loaded only on click.
 */
export async function importWebsiteFaq() {
  const [en, bn] = await Promise.all([
    import("@/messages/en.json"),
    import("@/messages/bn.json"),
  ]);
  const entries = en.default.faq.items.map((item, index) => ({
    category: "FAQ",
    titleEn: item.question,
    contentEn: item.answer,
    titleBn: bn.default.faq.items[index]?.question ?? null,
    contentBn: bn.default.faq.items[index]?.answer ?? null,
  }));
  const response = await apiPost<{
    data: { added: number; skipped: number };
  }>(`${endpoints.admin.chat.knowledge}/import`, { entries });

  return response.data;
}
