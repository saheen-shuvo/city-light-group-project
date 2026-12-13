"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getPublicProperties,
  getPublicProperty,
} from "@/services/property-service";
import type { PublicPropertyFilters } from "@/types/property.types";

export function usePublicProperties(filters: PublicPropertyFilters = {}) {
  return useQuery({
    queryKey: ["public-properties", filters],
    queryFn: () => getPublicProperties(filters),
    staleTime: 60 * 1000,
  });
}

export function useFeaturedProperties(limit = 3) {
  return usePublicProperties({ isFeatured: true, limit });
}

export function usePublicProperty(id: string) {
  return useQuery({
    queryKey: ["public-property", id],
    queryFn: () => getPublicProperty(id),
    enabled: Boolean(id),
    staleTime: 60 * 1000,
  });
}
