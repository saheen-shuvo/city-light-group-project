import { apiClient, apiGet } from "@/services/api-client";
import { endpoints } from "@/services/endpoints";
import type {
  Property,
  PropertyPagination,
  PropertyStatus,
  PropertyType,
} from "@/types/property.types";

export interface AdminPropertyFilters {
  page?: number;
  limit?: number;
  search?: string;
  type?: PropertyType;
  status?: PropertyStatus;
  categoryId?: string;
  locationId?: string;
  isFeatured?: boolean;
  isPublished?: boolean;
}

export interface AdminPropertiesResult {
  properties: Property[];
  meta: PropertyPagination;
}

export interface UpdateAdminPropertyPayload {
  title?: string;
  description?: string;
  type?: PropertyType;
  status?: PropertyStatus;
  price?: number | null;
  area?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  address?: string | null;
  thumbnail?: string | null;
  images?: string[];
  isFeatured?: boolean;
  isPublished?: boolean;
}

interface AdminPropertyListResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: Property[];
  meta: PropertyPagination;
}

interface AdminPropertyResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: Property;
}

export async function getAdminProperties(
  filters: AdminPropertyFilters = {},
): Promise<AdminPropertiesResult> {
  const response = await apiGet<AdminPropertyListResponse>(
    endpoints.admin.properties.root,
    { params: filters },
  );

  return { properties: response.data, meta: response.meta };
}

export async function getAdminProperty(slug: string): Promise<Property> {
  const response = await apiGet<AdminPropertyResponse>(
    endpoints.admin.properties.bySlug(slug),
  );

  return response.data;
}

export async function updateAdminProperty(
  slug: string,
  payload: UpdateAdminPropertyPayload,
): Promise<Property> {
  const response = await apiClient.patch<AdminPropertyResponse>(
    endpoints.admin.properties.bySlug(slug),
    payload,
  );

  return response.data.data;
}

export async function deleteAdminProperty(slug: string): Promise<void> {
  await apiClient.delete(endpoints.admin.properties.bySlug(slug));
}
