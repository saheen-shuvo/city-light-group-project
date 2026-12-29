import { apiClient, apiGet } from "@/lib/api-client";
import { endpoints } from "@/lib/endpoints";

export type PropertyInquiryType = "INTEREST" | "VISIT";
export type PropertyInquiryStatus = "NEW" | "CONTACTED" | "CLOSED";

export interface PropertyInquiryPayload {
  type: PropertyInquiryType;
  propertyId: string;
  fullName: string;
  email: string;
  phone: string;
  message?: string;
  /** ISO date-time with an offset. Required for visits. */
  preferredDate?: string;
}

export interface PropertyInquiry {
  id: string;
  type: PropertyInquiryType;
  fullName: string;
  email: string;
  phone: string;
  message: string | null;
  preferredDate: string | null;
  status: PropertyInquiryStatus;
  propertyId: string | null;
  property: { title: string; slug: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPropertyInquiryFilters {
  page?: number;
  limit?: number;
  status?: PropertyInquiryStatus;
  type?: PropertyInquiryType;
}

interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export interface AdminPropertyInquiriesResult {
  inquiries: PropertyInquiry[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export async function submitPropertyInquiry(
  payload: PropertyInquiryPayload,
): Promise<{ id: string }> {
  const response = await apiClient.post<ApiEnvelope<{ id: string }>>(
    endpoints.propertyInquiries.root,
    payload,
  );

  return response.data.data;
}

export async function getAdminPropertyInquiries(
  filters: AdminPropertyInquiryFilters = {},
): Promise<AdminPropertyInquiriesResult> {
  const response = await apiGet<
    ApiEnvelope<PropertyInquiry[]> & {
      meta: AdminPropertyInquiriesResult["meta"];
    }
  >(endpoints.admin.propertyInquiries.root, { params: filters });

  return { inquiries: response.data, meta: response.meta };
}

export async function updateAdminPropertyInquiryStatus(
  id: string,
  status: PropertyInquiryStatus,
): Promise<PropertyInquiry> {
  const response = await apiClient.patch<ApiEnvelope<PropertyInquiry>>(
    endpoints.admin.propertyInquiries.status(id),
    { status },
  );

  return response.data.data;
}
