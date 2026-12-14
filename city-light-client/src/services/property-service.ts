import { apiGet } from "@/services/api-client";
import { endpoints } from "@/services/endpoints";
import type {
  Property,
  PublicPropertiesResult,
  PublicPropertyFilters,
} from "@/types/property.types";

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
