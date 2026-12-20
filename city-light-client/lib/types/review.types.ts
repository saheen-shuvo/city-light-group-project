export interface Review {
  id: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PublicReviewsResult {
  reviews: Review[];
  meta: ReviewPagination;
}
