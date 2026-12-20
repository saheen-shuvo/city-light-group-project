import { ApiError, apiClient, apiGet } from "@/lib/api-client";
import { endpoints } from "@/lib/endpoints";
import type {
  Amenity,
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

  projectAddress?: string | null;
  landFullLocation?: string | null;
  designConsultant?: string | null;
  completionDate?: string | null;

  landArea?: number | null;
  landAreaUnit?: string | null;
  buildingCount?: number | null;
  totalFloors?: number | null;
  buildingStructure?: string | null;
  basementArea?: number | null;
  typicalFloorArea?: number | null;

  apartmentSize?: number | null;
  carpetArea?: number | null;
  unitsPerFloor?: number | null;
  totalUnits?: number | null;

  parkingCount?: number | null;
  liftCount?: number | null;
  staircaseCount?: number | null;

  thumbnail?: string | null;
  images?: string[];
  isFeatured?: boolean;
  isPublished?: boolean;
  categoryId: string;
  locationId: string;
  amenityIds?: string[];
}

export interface UploadedPropertyImage {
  url: string;
  filename: string;
  size: number;
}

export interface AdminPropertyOptions {
  categories: PropertyCategory[];
  locations: PropertyLocation[];
  amenities: Amenity[];
}

export type UpdateAdminPropertyPayload = Partial<CreateAdminPropertyPayload>;

interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

interface AdminPropertyListResponse extends ApiEnvelope<Property[]> {
  meta: PropertyPagination;
}

type UploadImageResponse = ApiEnvelope<UploadedPropertyImage>;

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

export async function getAdminPropertyOptions(): Promise<AdminPropertyOptions> {
  const [categoriesResponse, locationsResponse, amenitiesResponse] =
    await Promise.all([
      apiGet<ApiEnvelope<PropertyCategory[]>>(endpoints.admin.categories.root),
      apiGet<ApiEnvelope<PropertyLocation[]>>(endpoints.admin.locations.root),
      // Keep the form usable if an older API deployment does not expose the
      // amenities endpoint yet. Auth/other failures still propagate.
      apiGet<ApiEnvelope<Amenity[]>>(endpoints.admin.amenities.root).catch(
        (error: unknown) => {
          if (error instanceof ApiError && error.status === 404) {
            return {
              success: true,
              statusCode: 200,
              message: "Amenities endpoint unavailable",
              data: [] as Amenity[],
            };
          }

          throw error;
        },
      ),
    ]);

  return {
    categories: [...categoriesResponse.data].sort((a, b) =>
      a.name.localeCompare(b.name),
    ),
    locations: [...locationsResponse.data].sort((a, b) =>
      a.name.localeCompare(b.name),
    ),
    amenities: [...amenitiesResponse.data].sort((a, b) =>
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
  const response = await apiGet<ApiEnvelope<Property>>(
    endpoints.admin.properties.bySlug(slug),
  );

  return response.data;
}

export async function createAdminProperty(
  payload: CreateAdminPropertyPayload,
): Promise<Property> {
  const response = await apiClient.post<ApiEnvelope<Property>>(
    endpoints.admin.properties.root,
    payload,
  );

  return response.data.data;
}

export async function updateAdminProperty(
  slug: string,
  payload: UpdateAdminPropertyPayload,
): Promise<Property> {
  const response = await apiClient.patch<ApiEnvelope<Property>>(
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
