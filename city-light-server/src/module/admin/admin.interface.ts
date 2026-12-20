export type TAdminPropertyQuery = {
  page?: string | number;
  limit?: string | number;
  search?: string;
  type?: string;
  status?: string;
  categoryId?: string;
  locationId?: string;
  isFeatured?: string | boolean;
  isPublished?: string | boolean;
};

export type TAdminReviewQuery = {
  page?: string | number;
  limit?: string | number;
};
