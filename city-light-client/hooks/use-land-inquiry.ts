"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAdminLandInquiries,
  getAdminLandInquiry,
  submitLandInquiry,
  updateAdminLandInquiryStatus,
  type AdminLandInquiryFilters,
  type LandInquiryPayload,
  type LandInquirySubmission,
  type LandInquiryStatus,
} from "@/lib/land-inquiry-service";

export function useLandInquiry() {
  return useMutation<LandInquirySubmission, Error, LandInquiryPayload>({
    mutationFn: submitLandInquiry,
    retry: false,
  });
}

export function useAdminLandInquiries(
  filters: AdminLandInquiryFilters = {},
) {
  return useQuery({
    queryKey: ["admin-land-inquiries", filters],
    queryFn: () => getAdminLandInquiries(filters),
    staleTime: 30 * 1000,
  });
}

export function useAdminLandInquiry(id: string | null) {
  return useQuery({
    queryKey: ["admin-land-inquiry", id],
    queryFn: () => getAdminLandInquiry(id as string),
    enabled: Boolean(id),
    staleTime: 30 * 1000,
  });
}

export function useUpdateAdminLandInquiryStatus() {
  const queryClient = useQueryClient();

  return useMutation<
    Awaited<ReturnType<typeof updateAdminLandInquiryStatus>>,
    Error,
    { id: string; status: LandInquiryStatus }
  >({
    mutationFn: ({ id, status }) =>
      updateAdminLandInquiryStatus(id, status),
    onSuccess: async ({ id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-land-inquiries"] }),
        queryClient.invalidateQueries({
          queryKey: ["admin-land-inquiry", id],
        }),
      ]);
    },
  });
}
