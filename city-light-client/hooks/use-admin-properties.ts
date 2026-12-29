"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAdminLocation,
  createAdminProperty,
  deleteAdminProperty,
  getAllAdminProperties,
  getAdminProperties,
  getAdminPropertyOptions,
  updateAdminProperty,
  uploadAdminPropertyBrochure,
  uploadAdminPropertyImage,
  type AdminPropertyFilters,
  type AdminPropertyOptions,
  type CreateAdminLocationPayload,
  type CreateAdminPropertyPayload,
  type UpdateAdminPropertyPayload,
} from "@/lib/admin-property-service";
import type { Property, PropertyLocation } from "@/lib/types/property.types";

interface UpdateAdminPropertyVariables {
  slug: string;
  payload: UpdateAdminPropertyPayload;
}

interface DeleteAdminPropertyVariables {
  slug: string;
  fileUrls?: string[];
}

export function useAdminProperties(filters: AdminPropertyFilters = {}) {
  return useQuery({
    queryKey: ["admin-properties", filters],
    queryFn: () => getAdminProperties(filters),
    staleTime: 30 * 1000,
  });
}

export function useAllAdminProperties() {
  return useQuery({
    queryKey: ["admin-properties", "all"],
    queryFn: getAllAdminProperties,
    staleTime: 30 * 1000,
  });
}

export function useAdminPropertyOptions() {
  return useQuery({
    queryKey: ["admin-property-options"],
    queryFn: getAdminPropertyOptions,
    staleTime: 60 * 1000,
  });
}

export function useCreateAdminLocation() {
  const queryClient = useQueryClient();

  return useMutation<PropertyLocation, Error, CreateAdminLocationPayload>({
    mutationFn: createAdminLocation,
    onSuccess: (location) => {
      // Add it right away so the form can select it without a refetch.
      queryClient.setQueryData<AdminPropertyOptions>(
        ["admin-property-options"],
        (current) =>
          current && {
            ...current,
            locations: [...current.locations, location].sort((a, b) =>
              a.name.localeCompare(b.name),
            ),
          },
      );
    },
  });
}

export function useUploadAdminPropertyImage() {
  return useMutation({
    mutationFn: uploadAdminPropertyImage,
  });
}

export function useUploadAdminPropertyBrochure() {
  return useMutation({
    mutationFn: uploadAdminPropertyBrochure,
  });
}

export function useCreateAdminProperty() {
  const queryClient = useQueryClient();

  return useMutation<Property, Error, CreateAdminPropertyPayload>({
    mutationFn: createAdminProperty,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-properties"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-property-options"] }),
        queryClient.invalidateQueries({ queryKey: ["public-properties"] }),
        queryClient.invalidateQueries({ queryKey: ["public-property"] }),
      ]);
    },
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

  return useMutation<void, Error, DeleteAdminPropertyVariables>({
    mutationFn: ({ slug, fileUrls }) => deleteAdminProperty(slug, fileUrls),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-properties"] }),
        queryClient.invalidateQueries({ queryKey: ["public-properties"] }),
        queryClient.invalidateQueries({ queryKey: ["public-property"] }),
      ]);
    },
  });
}
