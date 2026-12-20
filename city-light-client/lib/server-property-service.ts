import "server-only";
import type {
  Property,
  PropertyFilterOptions,
  PublicPropertiesResult,
  PublicPropertyFilters,
} from "@/lib/types/property.types";

interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  meta?: PublicPropertiesResult["meta"];
}

export class PublicPropertyApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "PublicPropertyApiError";
  }
}

const apiOrigin = (
  process.env.API_PROXY_TARGET || "https://city-light-server.vercel.app"
).replace(/\/+$/, "");

async function getApiResponse<T>(path: string): Promise<T> {
  const response = await fetch(`${apiOrigin}/api${path}`, {
    next: { revalidate: 300 },
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new PublicPropertyApiError(
      `Public property API returned ${response.status}.`,
      response.status,
    );
  }

  return response.json() as Promise<T>;
}

export async function getPublicPropertyForPage(
  slug: string,
): Promise<Property> {
  const response = await getApiResponse<ApiEnvelope<Property>>(
    `/properties/${encodeURIComponent(slug)}`,
  );

  return response.data;
}

export async function getPublicPropertiesForPage(
  filters: PublicPropertyFilters = {},
): Promise<PublicPropertiesResult> {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined) {
      params.set(key, String(value));
    }
  }

  const query = params.size > 0 ? `?${params.toString()}` : "";
  const response = await getApiResponse<ApiEnvelope<Property[]>>(
    `/properties${query}`,
  );

  if (!response.meta) {
    throw new Error("Public property API did not return pagination metadata.");
  }

  return { properties: response.data, meta: response.meta };
}

export async function getPublicPropertyFilterOptionsForPage(): Promise<PropertyFilterOptions> {
  const response = await getApiResponse<ApiEnvelope<PropertyFilterOptions>>(
    "/properties/filters",
  );

  return response.data;
}
