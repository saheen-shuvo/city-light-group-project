import "server-only";
import type {
  PublicConstructionStatusDetailItem,
  PublicConstructionStatusOverviewItem,
} from "@/lib/types/construction-status.types";

interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export class PublicConstructionStatusApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "PublicConstructionStatusApiError";
  }
}

const apiOrigin = (
  process.env.NODE_ENV === "development"
    ? process.env.DEVELOPMENT_API_PROXY_TARGET || "http://127.0.0.1:5001"
    : process.env.API_PROXY_TARGET || "https://city-light-server.vercel.app"
).replace(/\/+$/, "");

async function getApiResponse<T>(path: string): Promise<T> {
  const response = await fetch(`${apiOrigin}/api${path}`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new PublicConstructionStatusApiError(
      `Public construction status API returned ${response.status}.`,
      response.status,
    );
  }

  return response.json() as Promise<T>;
}

export async function getPublicConstructionStatusesForPage(): Promise<
  PublicConstructionStatusOverviewItem[]
> {
  const response = await getApiResponse<
    ApiEnvelope<PublicConstructionStatusOverviewItem[]>
  >("/construction-status");

  return response.data;
}

export async function getPublicConstructionStatusForPage(
  slug: string,
): Promise<PublicConstructionStatusDetailItem> {
  const response = await getApiResponse<
    ApiEnvelope<PublicConstructionStatusDetailItem>
  >(`/construction-status/${encodeURIComponent(slug)}`);

  return response.data;
}
