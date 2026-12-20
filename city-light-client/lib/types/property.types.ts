export type PropertyType = "RESIDENTIAL" | "COMMERCIAL" | "LAND";

export type PropertyStatus = "UPCOMING" | "ONGOING" | "COMPLETED";

export interface Amenity {
  id: string;
  name: string;
  slug: string;
}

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

export interface PropertyAmenity {
  id: string;
  propertyId: string;
  amenityId: string;
  amenity: Amenity;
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

  // Project information
  projectAddress: string | null;
  landFullLocation: string | null;
  designConsultant: string | null;
  completionDate: string | null;

  // Land and building specifications
  landArea: string | null;
  landAreaUnit: string | null;
  buildingCount: number | null;
  totalFloors: number | null;
  buildingStructure: string | null;
  basementArea: string | null;
  typicalFloorArea: string | null;

  // Apartment specifications
  apartmentSize: string | null;
  carpetArea: string | null;
  unitsPerFloor: number | null;
  totalUnits: number | null;

  parkingCount: number | null;
  liftCount: number | null;
  staircaseCount: number | null;

  // Media
  thumbnail: string | null;
  images: string[];
  /** Optional media fields for listings that supply richer content. */
  floorPlans?: string[];
  videoUrl?: string | null;

  // Publishing
  isFeatured: boolean;
  isPublished: boolean;

  // Relations
  categoryId: string;
  locationId: string;
  category: PropertyCategory;
  location: PropertyLocation;
  amenities: PropertyAmenity[];

  createdAt: string;
  updatedAt: string;
}

export interface PropertyFilterOptions {
  categories: PropertyCategory[];
  locations: PropertyLocation[];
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
