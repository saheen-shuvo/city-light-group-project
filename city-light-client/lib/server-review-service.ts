import "server-only";
import type {
  PublicReviewsResult,
  Review,
  ReviewPagination,
} from "@/lib/types/review.types";
import type { PublicReviewFilters } from "@/lib/review-service";

interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  meta?: ReviewPagination;
}

export class PublicReviewApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "PublicReviewApiError";
  }
}

const apiOrigin = (
  process.env.API_PROXY_TARGET || "https://city-light-server.vercel.app"
).replace(/\/+$/, "");

export async function getPublicReviewsForPage(
  filters: PublicReviewFilters = {},
): Promise<PublicReviewsResult> {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined) {
      params.set(key, String(value));
    }
  }

  const query = params.size > 0 ? `?${params.toString()}` : "";
  const response = await fetch(`${apiOrigin}/api/reviews${query}`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new PublicReviewApiError(
      `Public reviews API returned ${response.status}.`,
      response.status,
    );
  }

  const payload = (await response.json()) as ApiEnvelope<Review[]>;

  if (!payload.meta) {
    throw new Error("Public reviews API did not return pagination metadata.");
  }

  return { reviews: payload.data, meta: payload.meta };
}
