"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteAdminProperty,
  getAdminProperties,
  updateAdminProperty,
  type AdminPropertyFilters,
  type UpdateAdminPropertyPayload,
} from "@/services/admin-property-service";
import type { Property } from "@/types/property.types";

interface UpdateAdminPropertyVariables {
  slug: string;
  payload: UpdateAdminPropertyPayload;
}

export function useAdminProperties(filters: AdminPropertyFilters = {}) {
  return useQuery({
    queryKey: ["admin-properties", filters],
    queryFn: () => getAdminProperties(filters),
    staleTime: 30 * 1000,
  });
}

export function useUpdateAdminProperty() {
  const queryClient = useQueryClient();

  return useMutation<Property, Error, UpdateAdminPropertyVariables>({
    mutationFn: ({ slug, payload }) => updateAdminProperty(slug, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-properties"] }),
        queryClient.invalidateQueries({ queryKey: ["public-properties"] }),
        queryClient.invalidateQueries({ queryKey: ["public-property"] }),
      ]);
    },
  });
}

export function useDeleteAdminProperty() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: deleteAdminProperty,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-properties"] }),
        queryClient.invalidateQueries({ queryKey: ["public-properties"] }),
        queryClient.invalidateQueries({ queryKey: ["public-property"] }),
      ]);
    },
  });
}
