import type { CreateAdminPropertyPayload } from "@/lib/admin-property-service";
import { getPropertyAmenities } from "@/lib/property-format";
import type {
  Property,
  PropertyStatus,
  PropertyType,
} from "@/lib/types/property.types";

export const PROPERTY_TYPES: PropertyType[] = [
  "RESIDENTIAL",
  "COMMERCIAL",
  "LAND",
];

export const PROPERTY_STATUSES: PropertyStatus[] = [
  "UPCOMING",
  "ONGOING",
  "COMPLETED",
];

export interface PropertyFormValues {
  title: string;
  description: string;
  type: PropertyType;
  status: PropertyStatus;
  categoryId: string;
  locationId: string;
  price: string;
  area: string;
  bedrooms: string;
  bathrooms: string;
  address: string;

  projectAddress: string;
  landFullLocation: string;
  designConsultant: string;
  completionDate: string;

  landArea: string;
  landAreaUnit: string;
  buildingCount: string;
  totalFloors: string;
  buildingStructure: string;
  basementArea: string;
  typicalFloorArea: string;

  apartmentSize: string;
  carpetArea: string;
  unitsPerFloor: string;
  totalUnits: string;

  parkingCount: string;
  liftCount: string;
  staircaseCount: string;

  thumbnail: string;
  imagesText: string;
  isFeatured: boolean;
  isPublished: boolean;
  amenityIds: string[];
}

export const EMPTY_PROPERTY_FORM_VALUES: PropertyFormValues = {
  title: "",
  description: "",
  type: "RESIDENTIAL",
  status: "UPCOMING",
  categoryId: "",
  locationId: "",
  price: "",
  area: "",
  bedrooms: "",
  bathrooms: "",
  address: "",

  projectAddress: "",
  landFullLocation: "",
  designConsultant: "",
  completionDate: "",

  landArea: "",
  landAreaUnit: "KATHA",
  buildingCount: "",
  totalFloors: "",
  buildingStructure: "",
  basementArea: "",
  typicalFloorArea: "",

  apartmentSize: "",
  carpetArea: "",
  unitsPerFloor: "",
  totalUnits: "",

  parkingCount: "",
  liftCount: "",
  staircaseCount: "",

  thumbnail: "",
  imagesText: "",
  isFeatured: false,
  isPublished: false,
  amenityIds: [],
};

export function formatPropertyEnumLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function parseNullableNumber(
  value: string,
  label: string,
  integer = false,
) {
  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  const parsed = Number(trimmed);

  if (
    !Number.isFinite(parsed) ||
    parsed < 0 ||
    (integer && !Number.isInteger(parsed))
  ) {
    throw new Error(
      `${label} must be a non-negative ${integer ? "whole number" : "number"}.`,
    );
  }

  return parsed;
}

export function parseImageLines(value: string): string[] {
  return [
    ...new Set(
      value
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    ),
  ];
}

function toDateInputValue(value: string | null | undefined) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

export function toPropertyFormValues(property: Property): PropertyFormValues {
  return {
    title: property.title,
    description: property.description,
    type: property.type,
    status: property.status,
    categoryId: property.categoryId,
    locationId: property.locationId,
    price: property.price ?? "",
    area: property.area ?? "",
    bedrooms: property.bedrooms?.toString() ?? "",
    bathrooms: property.bathrooms?.toString() ?? "",
    address: property.address ?? "",

    projectAddress: property.projectAddress ?? "",
    landFullLocation: property.landFullLocation ?? "",
    designConsultant: property.designConsultant ?? "",
    completionDate: toDateInputValue(property.completionDate),

    landArea: property.landArea ?? "",
    landAreaUnit: property.landAreaUnit ?? "",
    buildingCount: property.buildingCount?.toString() ?? "",
    totalFloors: property.totalFloors?.toString() ?? "",
    buildingStructure: property.buildingStructure ?? "",
    basementArea: property.basementArea ?? "",
    typicalFloorArea: property.typicalFloorArea ?? "",

    apartmentSize: property.apartmentSize ?? "",
    carpetArea: property.carpetArea ?? "",
    unitsPerFloor: property.unitsPerFloor?.toString() ?? "",
    totalUnits: property.totalUnits?.toString() ?? "",

    parkingCount: property.parkingCount?.toString() ?? "",
    liftCount: property.liftCount?.toString() ?? "",
    staircaseCount: property.staircaseCount?.toString() ?? "",

    thumbnail: property.thumbnail ?? "",
    imagesText: (property.images ?? []).join("\n"),
    isFeatured: property.isFeatured,
    isPublished: property.isPublished,
    amenityIds: getPropertyAmenities(property).map((amenity) => amenity.id),
  };
}

export function buildPropertyPayload(
  form: PropertyFormValues,
): CreateAdminPropertyPayload {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    type: form.type,
    status: form.status,
    categoryId: form.categoryId,
    locationId: form.locationId,
    price: parseNullableNumber(form.price, "Price"),
    area: parseNullableNumber(form.area, "Area"),
    bedrooms: parseNullableNumber(form.bedrooms, "Bedrooms", true),
    bathrooms: parseNullableNumber(form.bathrooms, "Bathrooms", true),
    address: form.address.trim() || null,

    projectAddress: form.projectAddress.trim() || null,
    landFullLocation: form.landFullLocation.trim() || null,
    designConsultant: form.designConsultant.trim() || null,
    completionDate: form.completionDate.trim() || null,

    landArea: parseNullableNumber(form.landArea, "Land area"),
    landAreaUnit: form.landAreaUnit.trim() || null,
    buildingCount: parseNullableNumber(form.buildingCount, "Number of buildings", true),
    totalFloors: parseNullableNumber(
      form.totalFloors,
      "Number of levels/stories",
      true,
    ),
    buildingStructure: form.buildingStructure.trim() || null,
    basementArea: parseNullableNumber(form.basementArea, "Basement area"),
    typicalFloorArea: parseNullableNumber(
      form.typicalFloorArea,
      "Typical floor area",
    ),

    apartmentSize: parseNullableNumber(form.apartmentSize, "Apartment size"),
    carpetArea: parseNullableNumber(form.carpetArea, "Carpet area"),
    unitsPerFloor: parseNullableNumber(form.unitsPerFloor, "Units per floor", true),
    totalUnits: parseNullableNumber(form.totalUnits, "Total units", true),

    parkingCount: parseNullableNumber(
      form.parkingCount,
      "Number of parking spaces",
      true,
    ),
    liftCount: parseNullableNumber(form.liftCount, "Number of lifts", true),
    staircaseCount: parseNullableNumber(
      form.staircaseCount,
      "Number of staircases",
      true,
    ),

    thumbnail: form.thumbnail.trim() || null,
    images: parseImageLines(form.imagesText),
    isFeatured: form.isFeatured,
    isPublished: form.isPublished,
    amenityIds: [...new Set(form.amenityIds)],
  };
}
