import type {
  Amenity,
  Property,
  PropertyLocation,
} from "@/lib/types/property.types";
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

/**
 * Bangla label for a generic category or amenity, looked up by its stable slug.
 * English, and any slug without a translation, shows the stored name.
 */
export function localizedTermName(
  item: { slug: string; name: string },
  names: Record<string, string>,
  locale: Locale,
): string {
  return locale === "bn" && Object.hasOwn(names, item.slug)
    ? names[item.slug]
    : item.name;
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

function joinUniqueLocationParts(
  values: Array<string | null | undefined>,
): string[] {
  return values
    .flatMap((value) => (value ?? "").split(","))
    .map((value) => value.trim())
    .filter(Boolean)
    .filter(
      (value, index, values) =>
        values.findIndex(
          (candidate) => candidate.toLowerCase() === value.toLowerCase(),
        ) === index,
    );
}

/** Human-readable label for a `PropertyLocation` relation. */
export function formatLocationLabel(
  location: Pick<PropertyLocation, "name" | "area" | "city">,
): string {
  return joinUniqueLocationParts([
    location.name,
    location.area,
    location.city,
  ]).join(", ");
}

/** Structured relation location (area/name/city), without the free-text address. */
export function getPropertyStructuredLocation(property: Property): string {
  return formatLocationLabel(property.location);
}

/** Display location: address when present, otherwise deduped location area and city. */
export function getPropertyLocation(property: {
  address?: string | null;
  location?: {
    area?: string | null;
    city?: string | null;
  } | null;
}): string {
  const address = property.address?.trim();
  if (address) {
    return address;
  }

  return joinUniqueLocationParts([
    property.location?.area,
    property.location?.city,
  ]).join(", ");
}

function getUniqueSources(sources: string[] | null | undefined): string[] {
  return [
    ...new Set(
      (sources ?? [])
        .filter((source): source is string => Boolean(source?.trim()))
        .map((source) => source.trim()),
    ),
  ];
}

export function getPropertyGallery(property: Property): string[] {
  return getUniqueSources(property.images);
}

export function getPropertyFloorPlans(property: Property): string[] {
  return getUniqueSources(property.floorPlans);
}

/** Video id from any common YouTube link, or null when it is not one. */
export function getYouTubeVideoId(
  url: string | null | undefined,
): string | null {
  const match = url
    ?.trim()
    .match(
      /^https?:\/\/(?:(?:www\.|m\.)?youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})(?:[?&#/]|$)/i,
    );

  return match?.[1] ?? null;
}

/** The first gallery image is the property's cover photo. */
export function getPropertyCoverImage(property: Property): string | null {
  return getPropertyGallery(property)[0] ?? null;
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

/** Exact pin when coordinates are saved, otherwise an address search. */
export function getPropertyMapQuery(property: Property): string {
  if (property.latitude && property.longitude) {
    return `${Number(property.latitude)},${Number(property.longitude)}`;
  }

  return getPropertyLocation(property);
}
