import type { CreateAdminPropertyPayload } from "@/lib/admin-property-service";
import {
  getPropertyAmenities,
  getYouTubeVideoId,
} from "@/lib/property-format";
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
  coordinates: string;

  designConsultant: string;
  launchDate: string;
  completionDate: string;

  landArea: string;
  landAreaUnit: string;
  buildingCount: string;
  totalFloors: string;
  buildingStructure: string;
  basementArea: string;

  unitsPerFloor: string;
  totalUnits: string;

  parkingCount: string;
  liftCount: string;
  staircaseCount: string;

  imagesText: string;
  floorPlansText: string;
  videoUrl: string;
  brochureUrl: string;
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
  coordinates: "",

  designConsultant: "",
  launchDate: "",
  completionDate: "",

  landArea: "",
  landAreaUnit: "KATHA",
  buildingCount: "",
  totalFloors: "",
  buildingStructure: "",
  basementArea: "",

  unitsPerFloor: "",
  totalUnits: "",

  parkingCount: "",
  liftCount: "",
  staircaseCount: "",

  imagesText: "",
  floorPlansText: "",
  videoUrl: "",
  brochureUrl: "",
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

/**
 * Reads "23.8359, 90.3766" (what Google Maps copies on right-click) or a full
 * Google Maps link that contains a pin.
 */
export function parseCoordinates(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return { latitude: null, longitude: null };
  }

  const number = "(-?\\d+(?:\\.\\d+)?)";
  const match =
    trimmed.match(new RegExp(`^${number}\\s*,\\s*${number}$`)) ??
    trimmed.match(new RegExp(`!3d${number}!4d${number}`)) ??
    trimmed.match(new RegExp(`[?&](?:q|query|ll)=${number}(?:,|%2C)${number}`)) ??
    trimmed.match(new RegExp(`@${number},${number}`));
  const latitude = Number(match?.[1]);
  const longitude = Number(match?.[2]);

  if (!match || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error(
      'Map position must look like "23.835919, 90.376654". In Google Maps, right-click the place and click the numbers to copy them.',
    );
  }

  return { latitude, longitude };
}

function parseVideoUrl(value: string) {
  const trimmed = value.trim();

  if (trimmed && !getYouTubeVideoId(trimmed)) {
    throw new Error("Video must be a valid YouTube link.");
  }

  return trimmed || null;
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
    coordinates:
      property.latitude && property.longitude
        ? `${property.latitude}, ${property.longitude}`
        : "",

    designConsultant: property.designConsultant ?? "",
    launchDate: toDateInputValue(property.launchDate),
    completionDate: toDateInputValue(property.completionDate),

    landArea: property.landArea ?? "",
    landAreaUnit: property.landAreaUnit ?? "",
    buildingCount: property.buildingCount?.toString() ?? "",
    totalFloors: property.totalFloors?.toString() ?? "",
    buildingStructure: property.buildingStructure ?? "",
    basementArea: property.basementArea ?? "",

    unitsPerFloor: property.unitsPerFloor?.toString() ?? "",
    totalUnits: property.totalUnits?.toString() ?? "",

    parkingCount: property.parkingCount?.toString() ?? "",
    liftCount: property.liftCount?.toString() ?? "",
    staircaseCount: property.staircaseCount?.toString() ?? "",

    imagesText: (property.images ?? []).join("\n"),
    floorPlansText: (property.floorPlans ?? []).join("\n"),
    videoUrl: property.videoUrl ?? "",
    brochureUrl: property.brochureUrl ?? "",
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
    ...parseCoordinates(form.coordinates),

    designConsultant: form.designConsultant.trim() || null,
    launchDate: form.launchDate.trim() || null,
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

    unitsPerFloor: parseNullableNumber(form.unitsPerFloor, "Units per floor", true),
    totalUnits: parseNullableNumber(form.totalUnits, "Total units", true),

    images: parseImageLines(form.imagesText),
    floorPlans: parseImageLines(form.floorPlansText),
    videoUrl: parseVideoUrl(form.videoUrl),
    brochureUrl: form.brochureUrl.trim() || null,
    isFeatured: form.isFeatured,
    isPublished: form.isPublished,
    amenityIds: [...new Set(form.amenityIds)],
  };
}
