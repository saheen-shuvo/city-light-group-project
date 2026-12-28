"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAdminReview,
  deleteAdminReview,
  getAdminReviews,
  uploadAdminReviewImage,
  type AdminReviewFilters,
  type CreateAdminReviewPayload,
} from "@/lib/admin-review-service";
import type { Review } from "@/lib/types/review.types";

interface DeleteAdminReviewVariables {
  id: string;
  imageUrl?: string | null;
}

export function useAdminReviews(filters: AdminReviewFilters = {}) {
  return useQuery({
    queryKey: ["admin-reviews", filters],
    queryFn: () => getAdminReviews(filters),
    staleTime: 30 * 1000,
  });
}

export function useUploadAdminReviewImage() {
  return useMutation({
    mutationFn: uploadAdminReviewImage,
  });
}

export function useCreateAdminReview() {
  const queryClient = useQueryClient();

  return useMutation<Review, Error, CreateAdminReviewPayload>({
    mutationFn: createAdminReview,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-reviews"] }),
        queryClient.invalidateQueries({ queryKey: ["public-reviews"] }),
      ]);
    },
  });
}

export function useDeleteAdminReview() {
  const queryClient = useQueryClient();

  return useMutation<
    { imageRemoved: boolean },
    Error,
    DeleteAdminReviewVariables
  >({
    mutationFn: ({ id, imageUrl }) => deleteAdminReview(id, imageUrl),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-reviews"] }),
        queryClient.invalidateQueries({ queryKey: ["public-reviews"] }),
      ]);
    },
  });
}
