import { apiGet } from "@/lib/api-client";
import { endpoints } from "@/lib/endpoints";
import type {
  Property,
  PropertyFilterOptions,
  PublicPropertiesResult,
  PublicPropertyFilters,
} from "@/lib/types/property.types";

interface PublicPropertyListResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: Property[];
  meta: PublicPropertiesResult["meta"];
}

interface PublicPropertyResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: Property;
}

interface PublicPropertyFilterOptionsResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: PropertyFilterOptions;
}

export async function getPublicProperties(
  filters: PublicPropertyFilters = {},
): Promise<PublicPropertiesResult> {
  const response = await apiGet<PublicPropertyListResponse>(
    endpoints.properties.root,
    { params: filters },
  );

  return { properties: response.data, meta: response.meta };
}

export async function getPublicProperty(slug: string): Promise<Property> {
  const response = await apiGet<PublicPropertyResponse>(
    endpoints.properties.bySlug(slug),
  );

  return response.data;
}

export async function getPublicPropertyFilterOptions(): Promise<PropertyFilterOptions> {
  const response = await apiGet<PublicPropertyFilterOptionsResponse>(
    endpoints.properties.filters,
  );

  return response.data;
}
