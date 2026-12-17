import { ApiError, apiClient, apiGet } from "@/lib/api-client";
import { endpoints } from "@/lib/endpoints";
import type {
  Property,
  PropertyCategory,
  PropertyLocation,
  PropertyPagination,
  PropertyStatus,
  PropertyType,
} from "@/lib/types/property.types";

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

export interface CreateAdminPropertyPayload {
  title: string;
  description: string;
  type: PropertyType;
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
  categoryId: string;
  locationId: string;
}

export interface UploadedPropertyImage {
  url: string;
  filename: string;
  size: number;
}

export interface AdminPropertyOptions {
  categories: PropertyCategory[];
  locations: PropertyLocation[];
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

interface UploadImageResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: UploadedPropertyImage;
}

export async function uploadAdminPropertyImage(
  file: File,
): Promise<UploadedPropertyImage> {
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(endpoints.admin.uploads.propertyImage, {
    method: "POST",
    body: formData,
    credentials: "include",
  });

  const payload = (await response.json().catch(() => null)) as
    | UploadImageResponse
    | { message?: string }
    | null;

  if (!response.ok) {
    throw new ApiError(
      payload?.message ?? "Unable to upload the image. Please try again.",
      response.status,
    );
  }

  if (!payload || !("data" in payload)) {
    throw new ApiError("Unexpected response from the upload endpoint.");
  }

  return payload.data;
}

/**
 * Derives category and location choices from the existing admin properties
 * endpoint so the add-property form works with every deployed API version.
 */
export async function getAdminPropertyOptions(): Promise<AdminPropertyOptions> {
  const categories = new Map<string, PropertyCategory>();
  const locations = new Map<string, PropertyLocation>();
  const limit = 100;
  let page = 1;

  while (true) {
    const response = await apiGet<AdminPropertyListResponse>(
      endpoints.admin.properties.root,
      { params: { page, limit } },
    );

    response.data.forEach((property) => {
      if (property.category) {
        categories.set(property.category.id, property.category);
      }

      if (property.location) {
        locations.set(property.location.id, property.location);
      }
    });

    const totalPages = response.meta?.totalPages ?? 1;

    if (page >= totalPages) {
      break;
    }

    page += 1;
  }

  return {
    categories: Array.from(categories.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    ),
    locations: Array.from(locations.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    ),
  };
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

export async function getAllAdminProperties(): Promise<Property[]> {
  const properties: Property[] = [];
  const limit = 100;
  let page = 1;

  while (true) {
    const response = await apiGet<AdminPropertyListResponse>(
      endpoints.admin.properties.root,
      { params: { page, limit } },
    );

    properties.push(...response.data);

    const totalPages = response.meta?.totalPages ?? 1;

    if (page >= totalPages) {
      break;
    }

    page += 1;
  }

  return properties;
}

export async function getAdminProperty(slug: string): Promise<Property> {
  const response = await apiGet<AdminPropertyResponse>(
    endpoints.admin.properties.bySlug(slug),
  );

  return response.data;
}

export async function createAdminProperty(
  payload: CreateAdminPropertyPayload,
): Promise<Property> {
  const response = await apiClient.post<AdminPropertyResponse>(
    endpoints.admin.properties.root,
    payload,
  );

  return response.data.data;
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

async function cleanupPropertyImages(imageUrls: string[]): Promise<void> {
  const localUrls = imageUrls.filter((url) =>
    url.startsWith("/images/property/"),
  );

  if (localUrls.length === 0) {
    return;
  }

  const response = await fetch(endpoints.admin.uploads.propertyImage, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ urls: localUrls }),
    credentials: "include",
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;
    throw new ApiError(
      payload?.message ?? "Unable to delete property images.",
      response.status,
    );
  }
}

export async function deleteAdminProperty(
  slug: string,
  imageUrls: string[] = [],
): Promise<void> {
  await apiClient.delete(endpoints.admin.properties.bySlug(slug));

  try {
    await cleanupPropertyImages(imageUrls);
  } catch (error) {
    // The property itself is already deleted; report cleanup issues without
    // blocking the delete flow.
    console.error("Failed to clean up property images:", error);
  }
}
