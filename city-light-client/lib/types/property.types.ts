export type PropertyType = "RESIDENTIAL" | "COMMERCIAL" | "LAND";

export type PropertyStatus = "UPCOMING" | "ONGOING" | "COMPLETED";

export interface PropertyCategory {
  id: string;
  name: string;
  slug: string;
}

export interface PropertyLocation {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  area: string | null;
}

export interface Property {
  id: string;
  title: string;
  slug: string;
  description: string;
  type: PropertyType;
  status: PropertyStatus;
  price: string | null;
  area: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  address: string | null;
  thumbnail: string | null;
  images: string[];
  /** Optional media fields for listings that supply richer content. */
  floorPlans?: string[];
  videoUrl?: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  categoryId: string;
  locationId: string;
  category: PropertyCategory;
  location: PropertyLocation;
  createdAt: string;
  updatedAt: string;
}

export interface PublicPropertyFilters {
  page?: number;
  limit?: number;
  search?: string;
  type?: PropertyType;
  status?: PropertyStatus;
  categoryId?: string;
  categorySlug?: string;
  locationId?: string;
  locationSlug?: string;
  isFeatured?: boolean;
  minPrice?: number;
  maxPrice?: number;
}

export interface PropertyPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PublicPropertiesResult {
  properties: Property[];
  meta: PropertyPagination;
}
