import type { Amenity, Property } from "@/lib/types/property.types";
import type { Locale } from "@/lib/i18n";

export function formatPropertyAmount(
  value: string | number | null | undefined,
  locale: Locale = "en",
): string | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const amount = typeof value === "number" ? value : Number(value);

  return Number.isFinite(amount)
    ? new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-BD", {
        maximumFractionDigits: 2,
      }).format(amount)
    : String(value);
}

export function formatPropertyLabel(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function formatPropertyDate(
  value: string | null | undefined,
  locale: Locale = "en",
): string | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? null
    : new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date);
}

export function getPropertyLocation(property: Property): string {
  const parts = [
    property.address,
    property.location.area,
    property.location.name,
    property.location.city,
  ]
    .flatMap((value) => (value ?? "").split(","))
    .map((value) => value.trim())
    .filter(Boolean)
    .filter(
      (value, index, values) =>
        values.findIndex(
          (candidate) => candidate.toLowerCase() === value.toLowerCase(),
        ) === index,
    );

  return parts.join(", ");
}

export function getPropertyGallery(property: Property): string[] {
  return [
    ...new Set(
      [property.thumbnail, ...(property.images ?? [])]
        .filter((source): source is string => Boolean(source?.trim()))
        .map((source) => source.trim()),
    ),
  ];
}

export function getPropertyAmenities(property: Property): Amenity[] {
  const amenities = new Map<string, Amenity>();

  for (const relation of property.amenities ?? []) {
    if (relation?.amenity?.id) {
      amenities.set(relation.amenity.id, relation.amenity);
    }
  }

  return Array.from(amenities.values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}

/**
 * The current API stores gallery photos in a single `images` array. If a
 * listing includes media fields later, match `floorPlans` first; otherwise
 * use image URLs that clearly identify a floor plan or layout drawing.
 */
export function getPropertyFloorPlans(property: Property): string[] {
  const configured = property.floorPlans
    ?.filter((source): source is string => Boolean(source?.trim()))
    .map((source) => source.trim());

  if (configured && configured.length > 0) {
    return [...new Set(configured)];
  }

  return [
    ...new Set(
      (property.images ?? [])
        .filter((source) => Boolean(source?.trim()))
        .filter((source) => /floor[\s_-]?plan|layout|plan[\s_-]?\d/i.test(source)),
    ),
  ];
}

export function getPropertyMapQuery(property: Property): string {
  return getPropertyLocation(property);
}
