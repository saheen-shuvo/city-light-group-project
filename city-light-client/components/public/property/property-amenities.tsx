"use client";

import { Check } from "lucide-react";
import { PropertySectionHeading } from "@/components/public/property/property-section-heading";
import {
  getPropertyAmenities,
  localizedTermName,
} from "@/lib/property-format";
import { useLocale } from "@/lib/providers/locale-provider";
import type { Property } from "@/lib/types/property.types";

export function PropertyAmenities({ property }: { property: Property }) {
  const { locale, messages } = useLocale();
  const amenities = getPropertyAmenities(property);

  if (amenities.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="property-amenities-title"
      className="reveal"
    >
      <PropertySectionHeading
        id="property-amenities-title"
        title={messages.property.specifications.amenities.title}
      />

      <ul className="mt-6 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
        {amenities.map((amenity) => (
          <li
            key={amenity.id}
            className="flex min-w-0 items-center gap-2.5 text-sm text-foreground"
          >
            <Check
              size={15}
              className="shrink-0 text-gold"
              aria-hidden="true"
            />
            <span className="min-w-0 break-words">
              {localizedTermName(amenity, messages.property.amenityNames, locale)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
