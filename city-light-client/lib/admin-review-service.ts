import { ApiError, apiClient, apiGet } from "@/lib/api-client";
import { endpoints } from "@/lib/endpoints";
import type { Review, ReviewPagination } from "@/lib/types/review.types";

export interface AdminReviewFilters {
  page?: number;
  limit?: number;
}

export interface AdminReviewsResult {
  reviews: Review[];
  meta: ReviewPagination;
}

export interface CreateAdminReviewPayload {
  imageUrl: string;
}

export interface UploadedReviewImage {
  url: string;
  filename: string;
  size: number;
}

interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

interface AdminReviewListResponse extends ApiEnvelope<Review[]> {
  meta: ReviewPagination;
}

type UploadImageResponse = ApiEnvelope<UploadedReviewImage>;

export async function getAdminReviews(
  filters: AdminReviewFilters = {},
): Promise<AdminReviewsResult> {
  const response = await apiGet<AdminReviewListResponse>(
    endpoints.admin.reviews.root,
    { params: filters },
  );

  return { reviews: response.data, meta: response.meta };
}

export async function createAdminReview(
  payload: CreateAdminReviewPayload,
): Promise<Review> {
  const response = await apiClient.post<ApiEnvelope<Review>>(
    endpoints.admin.reviews.root,
    payload,
  );

  return response.data.data;
}

export async function uploadAdminReviewImage(
  file: File,
): Promise<UploadedReviewImage> {
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(endpoints.admin.uploads.reviewImage, {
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
      payload?.message ?? "Unable to upload the review image. Please try again.",
      response.status,
    );
  }

  if (!payload || !("data" in payload)) {
    throw new ApiError("Unexpected response from the upload endpoint.");
  }

  return payload.data;
}

export async function cleanupReviewImages(imageUrls: string[]): Promise<void> {
  const localUrls = imageUrls.filter((url) =>
    url.startsWith("/images/reviews/"),
  );

  if (localUrls.length === 0) {
    return;
  }

  const response = await fetch(endpoints.admin.uploads.reviewImage, {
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
      payload?.message ?? "Unable to delete review images.",
      response.status,
    );
  }
}

export async function deleteAdminReview(
  id: string,
  imageUrl?: string | null,
): Promise<{ imageRemoved: boolean }> {
  await apiClient.delete(endpoints.admin.reviews.byId(id));

  if (!imageUrl) {
    return { imageRemoved: true };
  }

  try {
    await cleanupReviewImages([imageUrl]);
    return { imageRemoved: true };
  } catch (error) {
    // The review record is already deleted, so report this without failing
    // the delete.
    console.error("Failed to clean up the review image:", error);
    return { imageRemoved: false };
  }
}
