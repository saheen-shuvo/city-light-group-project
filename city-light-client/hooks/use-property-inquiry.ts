"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAdminPropertyInquiries,
  submitPropertyInquiry,
  updateAdminPropertyInquiryStatus,
  type AdminPropertyInquiryFilters,
  type PropertyInquiryStatus,
} from "@/lib/property-inquiry-service";

export function usePropertyInquiry() {
  return useMutation({ mutationFn: submitPropertyInquiry, retry: false });
}

export function useAdminPropertyInquiries(
  filters: AdminPropertyInquiryFilters = {},
) {
  return useQuery({
    queryKey: ["admin-property-inquiries", filters],
    queryFn: () => getAdminPropertyInquiries(filters),
    staleTime: 30 * 1000,
  });
}

export function useUpdateAdminPropertyInquiryStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: PropertyInquiryStatus;
    }) => updateAdminPropertyInquiryStatus(id, status),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin-property-inquiries"] }),
  });
}
