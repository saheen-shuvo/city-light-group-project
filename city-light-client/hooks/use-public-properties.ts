"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getPublicProperties,
  getPublicProperty,
  getPublicPropertyFilterOptions,
} from "@/lib/property-service";
import type {
  Property,
  PropertyFilterOptions,
  PublicPropertyFilters,
} from "@/lib/types/property.types";

export function usePublicProperties(
  filters: PublicPropertyFilters = {},
  initialData?: Awaited<ReturnType<typeof getPublicProperties>>,
) {
  return useQuery({
    queryKey: ["public-properties", filters],
    queryFn: () => getPublicProperties(filters),
    initialData,
    staleTime: 60 * 1000,
  });
}

export function usePublicPropertyFilterOptions(
  initialData?: PropertyFilterOptions,
) {
  return useQuery({
    queryKey: ["public-property-filter-options"],
    queryFn: getPublicPropertyFilterOptions,
    initialData,
    staleTime: 5 * 60 * 1000,
  });
}

export function useFeaturedProperties(
  limit = 3,
  initialData?: Awaited<ReturnType<typeof getPublicProperties>>,
) {
  return usePublicProperties({ isFeatured: true, limit }, initialData);
}

export function usePublicProperty(slug: string, initialData?: Property) {
  return useQuery({
    queryKey: ["public-property", slug],
    queryFn: () => getPublicProperty(slug),
    enabled: Boolean(slug),
    initialData,
    staleTime: 60 * 1000,
  });
}
