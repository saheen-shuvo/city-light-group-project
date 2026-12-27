import { ApiError, apiClient, apiGet } from "@/lib/api-client";
import { endpoints } from "@/lib/endpoints";

export interface LandInquiryPayload {
  fullName: string;
  propertyCategory: "residential";
  phone: string;
  landAddress?: string;
  location?: "mirpur-12" | "pallabi" | "sagufta-housing" | "uttara-sector-17";
  landSizeKatha?: number;
  email?: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export interface LandInquirySubmission {
  id: string;
}

export type LandInquiryStatus = "NEW" | "CONTACTED" | "CLOSED";

export interface LandInquiry {
  id: string;
  fullName: string;
  propertyCategory: "residential";
  landAddress: string | null;
  location:
    | "mirpur-12"
    | "pallabi"
    | "sagufta-housing"
    | "uttara-sector-17"
    | null;
  phone: string;
  landSizeKatha: string | null;
  email: string | null;
  status: LandInquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface LandInquiryPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminLandInquiryFilters {
  page?: number;
  limit?: number;
  status?: LandInquiryStatus;
}

export interface AdminLandInquiriesResult {
  inquiries: LandInquiry[];
  meta: LandInquiryPagination;
}

interface AdminLandInquiryListResponse extends ApiEnvelope<LandInquiry[]> {
  meta: LandInquiryPagination;
}

export async function submitLandInquiry(
  payload: LandInquiryPayload,
): Promise<LandInquirySubmission> {
  const response = await apiClient.post<ApiEnvelope<LandInquirySubmission>>(
    endpoints.landInquiries.root,
    payload,
  );

  if (response.status !== 201) {
    throw new ApiError(
      "The inquiry was not submitted.",
      response.status,
    );
  }

  return response.data.data;
}

export async function getAdminLandInquiries(
  filters: AdminLandInquiryFilters = {},
): Promise<AdminLandInquiriesResult> {
  const response = await apiGet<AdminLandInquiryListResponse>(
    endpoints.admin.landInquiries.root,
    { params: filters },
  );

  return {
    inquiries: response.data,
    meta: response.meta,
  };
}

export async function getAdminLandInquiry(
  id: string,
): Promise<LandInquiry> {
  const response = await apiGet<ApiEnvelope<LandInquiry>>(
    endpoints.admin.landInquiries.byId(id),
  );

  return response.data;
}

export async function updateAdminLandInquiryStatus(
  id: string,
  status: LandInquiryStatus,
): Promise<LandInquiry> {
  const response = await apiClient.patch<ApiEnvelope<LandInquiry>>(
    endpoints.admin.landInquiries.status(id),
    { status },
  );

  return response.data.data;
}
