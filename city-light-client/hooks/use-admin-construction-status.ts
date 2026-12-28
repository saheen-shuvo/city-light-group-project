"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAdminConstructionStatus,
  deleteAdminConstructionStatus,
  getAdminConstructionStatus,
  getAdminConstructionStatuses,
  getAdminConstructionStatusOptions,
  updateAdminConstructionStatus,
} from "@/lib/admin-construction-status-service";
import type {
  AdminConstructionStatusDetail,
  AdminConstructionStatusFilters,
  CreateAdminConstructionStatusPayload,
  UpdateAdminConstructionStatusPayload,
} from "@/lib/types/construction-status.types";

interface UpdateAdminConstructionStatusVariables {
  id: string;
  payload: UpdateAdminConstructionStatusPayload;
}

export function useAdminConstructionStatuses(
  filters: AdminConstructionStatusFilters = {},
) {
  return useQuery({
    queryKey: ["admin-construction-statuses", filters],
    queryFn: () => getAdminConstructionStatuses(filters),
    staleTime: 30 * 1000,
  });
}

export function useAdminConstructionStatus(id: string | null) {
  return useQuery({
    queryKey: ["admin-construction-status", id],
    queryFn: () => getAdminConstructionStatus(id as string),
    enabled: Boolean(id),
    staleTime: 30 * 1000,
  });
}

export function useAdminConstructionStatusOptions() {
  return useQuery({
    queryKey: ["admin-construction-status-options"],
    queryFn: getAdminConstructionStatusOptions,
    staleTime: 60 * 1000,
  });
}

export function useCreateAdminConstructionStatus() {
  const queryClient = useQueryClient();

  return useMutation<
    AdminConstructionStatusDetail,
    Error,
    CreateAdminConstructionStatusPayload
  >({
    mutationFn: createAdminConstructionStatus,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-construction-statuses"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["admin-construction-status-options"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["admin-properties"],
        }),
      ]);
    },
  });
}

export function useUpdateAdminConstructionStatus() {
  const queryClient = useQueryClient();

  return useMutation<
    AdminConstructionStatusDetail,
    Error,
    UpdateAdminConstructionStatusVariables
  >({
    mutationFn: ({ id, payload }) =>
      updateAdminConstructionStatus(id, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-construction-statuses"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["admin-construction-status"],
        }),
      ]);
    },
  });
}

export function useDeleteAdminConstructionStatus() {
  const queryClient = useQueryClient();

  return useMutation<AdminConstructionStatusDetail, Error, string>({
    mutationFn: deleteAdminConstructionStatus,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-construction-statuses"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["admin-construction-status-options"],
        }),
      ]);
    },
  });
}
