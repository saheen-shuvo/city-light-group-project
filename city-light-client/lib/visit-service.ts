import { apiGet } from "@/lib/api-client";
import { endpoints } from "@/lib/endpoints";

export interface VisitDay {
  date: string;
  label: string;
  visits: number;
}

export interface VisitStats {
  total: number;
  today: number;
  last7Days: VisitDay[];
}

export async function getVisitStats(): Promise<VisitStats> {
  const response = await apiGet<{ data: VisitStats }>(endpoints.admin.visits);

  return response.data;
}
