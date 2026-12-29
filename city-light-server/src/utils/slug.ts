import slugify from "slugify";

const slugifyOptions = {
  lower: true,
  strict: true,
  trim: true,
} as const;

export type TPropertySlugParts = {
  title: string;
  area?: string | null;
  locationName?: string | null;
  city?: string | null;
  purpose?: string | null;
};

export const buildPropertySlug = ({
  title,
  area,
  locationName,
  city,
  purpose,
}: TPropertySlugParts) => {
  // Prefer the location's area, but fall back to its name when the area is missing.
  const locationLabel = area?.trim() || locationName?.trim();
  const purposeLabel = purpose?.trim();

  const parts = [title];

  if (purposeLabel) {
    parts.push(`for ${purposeLabel}`, "in");
  }

  if (locationLabel) {
    parts.push(locationLabel);
  }

  if (city?.trim()) {
    parts.push(city.trim());
  }

  return slugify(parts.join(" "), slugifyOptions) || "property";
};

export const buildLocationSlug = (name: string) =>
  slugify(name, slugifyOptions) || "location";
