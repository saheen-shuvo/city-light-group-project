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

interface VisitStatsResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: VisitStats;
}

export async function getVisitStats(): Promise<VisitStats> {
  const response = await fetch("/stats/visits", {
    credentials: "same-origin",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Unable to load visit statistics.");
  }

  const payload = (await response.json()) as VisitStatsResponse;
  return payload.data;
}
