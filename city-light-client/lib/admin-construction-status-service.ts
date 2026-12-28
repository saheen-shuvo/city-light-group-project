import { apiClient, apiGet } from "@/lib/api-client";
import { endpoints } from "@/lib/endpoints";
import type {
  AdminConstructionStatusDetail,
  AdminConstructionStatusFilters,
  AdminConstructionStatusListResult,
  AdminConstructionStatusListItem,
  AdminConstructionStatusOptions,
  CreateAdminConstructionStatusPayload,
  UpdateAdminConstructionStatusPayload,
} from "@/lib/types/construction-status.types";
import type { PropertyPagination } from "@/lib/types/property.types";

interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

interface AdminConstructionStatusListResponse
  extends ApiEnvelope<AdminConstructionStatusListItem[]> {
  meta: PropertyPagination;
}

export async function getAdminConstructionStatusOptions(): Promise<AdminConstructionStatusOptions> {
  const response = await apiGet<ApiEnvelope<AdminConstructionStatusOptions>>(
    endpoints.admin.constructionStatus.options,
  );

  return response.data;
}

export async function getAdminConstructionStatuses(
  filters: AdminConstructionStatusFilters = {},
): Promise<AdminConstructionStatusListResult> {
  const response = await apiGet<AdminConstructionStatusListResponse>(
    endpoints.admin.constructionStatus.root,
    { params: filters },
  );

  return { constructionStatuses: response.data, meta: response.meta };
}

export async function getAdminConstructionStatus(
  id: string,
): Promise<AdminConstructionStatusDetail> {
  const response = await apiGet<ApiEnvelope<AdminConstructionStatusDetail>>(
    endpoints.admin.constructionStatus.byId(id),
  );

  return response.data;
}

export async function createAdminConstructionStatus(
  payload: CreateAdminConstructionStatusPayload,
): Promise<AdminConstructionStatusDetail> {
  const response = await apiClient.post<
    ApiEnvelope<AdminConstructionStatusDetail>
  >(endpoints.admin.constructionStatus.root, payload);

  return response.data.data;
}

export async function updateAdminConstructionStatus(
  id: string,
  payload: UpdateAdminConstructionStatusPayload,
): Promise<AdminConstructionStatusDetail> {
  const response = await apiClient.patch<
    ApiEnvelope<AdminConstructionStatusDetail>
  >(endpoints.admin.constructionStatus.byId(id), payload);

  return response.data.data;
}

export async function deleteAdminConstructionStatus(
  id: string,
): Promise<AdminConstructionStatusDetail> {
  const response = await apiClient.delete<
    ApiEnvelope<AdminConstructionStatusDetail>
  >(endpoints.admin.constructionStatus.byId(id));

  return response.data.data;
}
