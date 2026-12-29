import { apiClient, apiGet, apiPost } from "@/lib/api-client";
import { endpoints } from "@/lib/endpoints";

export const leadTypeLabels = {
  PROPERTY_ENQUIRY: "Property enquiry",
  SITE_VISIT: "Site visit request",
  CONSULTATION: "Sales consultation",
  LANDOWNER: "Landowner partnership",
  SUPPORT: "Customer support",
} as const;

export const leadStatusLabels = {
  NEW: "New",
  CONTACTED: "Contacted",
  IN_PROGRESS: "In progress",
  CLOSED: "Closed",
} as const;

export type LeadType = keyof typeof leadTypeLabels;
export type LeadStatus = keyof typeof leadStatusLabels;
export type LeadFollowUp = "overdue" | "today" | "upcoming";
export type LeadAssignee = { id: string; name: string };

export type Lead = {
  id: string;
  type: LeadType;
  status: LeadStatus;
  fullName: string;
  phone: string;
  propertyTitle: string | null;
  followUpAt: string | null;
  createdAt: string;
  readAt: string | null;
  assignedTo: LeadAssignee | null;
};

export type LeadDetails = Lead & {
  email: string | null;
  locale: string;
  message: string | null;
  requirements: string | null;
  preferredDate: string | null;
  consentedAt: string;
  updatedAt: string;
  property: { slug: string } | null;
  notes: { id: string; kind: string; authorName: string; body: string; createdAt: string }[];
};

export type LeadFilters = {
  page: number;
  limit: number;
  search?: string;
  status?: LeadStatus;
  type?: LeadType;
  assignedToId?: string;
  followUp?: LeadFollowUp;
};

export type LeadChanges = {
  status?: LeadStatus;
  assignedToId?: string | null;
  followUpAt?: string | null;
};

export async function searchLeads(filters: LeadFilters) {
  // Sent in the body so names and numbers stay out of URL logs.
  const response = await apiPost<{
    data: Lead[];
    meta: { page: number; limit: number; total: number; totalPages: number };
  }>(endpoints.admin.leads.search, filters);

  return { leads: response.data, meta: response.meta };
}

export async function getLead(id: string) {
  const response = await apiGet<{ data: LeadDetails }>(
    endpoints.admin.leads.byId(id),
  );

  return response.data;
}

export async function getLeadAssignees() {
  const response = await apiGet<{ data: LeadAssignee[] }>(
    endpoints.admin.leads.assignees,
  );

  return response.data;
}

export async function updateLead(id: string, changes: LeadChanges) {
  await apiClient.patch(endpoints.admin.leads.byId(id), changes);
}

export async function markLeadRead(id: string) {
  await apiPost(endpoints.admin.leads.read(id), {});
}

export async function addLeadNote(id: string, body: string) {
  await apiPost(endpoints.admin.leads.notes(id), { body });
}

export async function deleteLead(id: string) {
  await apiClient.delete(endpoints.admin.leads.byId(id));
}
