"use client";

import { MapPin } from "lucide-react";
import {
  getPropertyLocation,
  localizedTermName,
} from "@/lib/property-format";
import type { Property } from "@/lib/types/property.types";
import { useLocale } from "@/lib/providers/locale-provider";

interface PropertySummaryProps {
  property: Property;
}

export function PropertySummary({ property }: PropertySummaryProps) {
  const { locale, messages } = useLocale();
  const location = getPropertyLocation(property);

  return (
    <header className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
        {messages.property.statuses[property.status]}
        <span aria-hidden="true" className="mx-2">
          ·
        </span>
        {localizedTermName(
          property.category,
          messages.property.categoryNames,
          locale,
        )}
      </p>

      <h1 className="mt-3 font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.12] tracking-[-0.02em] text-foreground">
        {property.title}
      </h1>

      {location ? (
        <p className="mt-4 flex min-w-0 items-start gap-2 text-base leading-6 text-muted-foreground">
          <MapPin size={17} className="mt-1 shrink-0 text-gold" aria-hidden="true" />
          <span className="min-w-0 break-words">{location}</span>
        </p>
      ) : null}

      <p className="mt-6 whitespace-pre-line text-base leading-8 text-muted-foreground">
        {property.description}
      </p>
    </header>
  );
}
