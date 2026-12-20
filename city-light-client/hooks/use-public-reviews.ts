"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getPublicReviews,
  type PublicReviewFilters,
} from "@/lib/review-service";
import type { PublicReviewsResult } from "@/lib/types/review.types";

export function usePublicReviews(
  filters: PublicReviewFilters = {},
  initialData?: PublicReviewsResult,
) {
  return useQuery({
    queryKey: ["public-reviews", filters],
    queryFn: () => getPublicReviews(filters),
    initialData,
    staleTime: 60 * 1000,
  });
}
