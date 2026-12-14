export type TPropertyQuery = {
  page?: string | number;
  limit?: string | number;
  search?: string;
  type?: string;
  status?: string;
  categoryId?: string;
  categorySlug?: string;
  locationId?: string;
  locationSlug?: string;
  isFeatured?: string | boolean;
  minPrice?: string | number;
  maxPrice?: string | number;
};
