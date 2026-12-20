import { apiGet } from "@/lib/api-client";
import { endpoints } from "@/lib/endpoints";
import type {
  PublicReviewsResult,
  Review,
  ReviewPagination,
} from "@/lib/types/review.types";

export interface PublicReviewFilters {
  page?: number;
  limit?: number;
}

interface PublicReviewListResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: Review[];
  meta: ReviewPagination;
}

export async function getPublicReviews(
  filters: PublicReviewFilters = {},
): Promise<PublicReviewsResult> {
  const response = await apiGet<PublicReviewListResponse>(
    endpoints.reviews.root,
    { params: filters },
  );

  return { reviews: response.data, meta: response.meta };
}
