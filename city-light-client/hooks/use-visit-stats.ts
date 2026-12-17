"use client";

import { useQuery } from "@tanstack/react-query";
import { getVisitStats } from "@/lib/visit-service";

export function useVisitStats() {
  return useQuery({
    queryKey: ["visit-stats"],
    queryFn: getVisitStats,
    staleTime: 30 * 1000,
  });
}
