"use client";

import { ArrowUpRight, MapPin } from "lucide-react";
import { PropertySectionHeading } from "@/components/public/property/property-section-heading";
import {
  getPropertyMapQuery,
  getPropertyStructuredLocation,
} from "@/lib/property-format";
import type { Property } from "@/lib/types/property.types";
import { useLocale } from "@/lib/providers/locale-provider";

interface PropertyMediaProps {
  property: Property;
}

export function PropertyLocation({ property }: PropertyMediaProps) {
  const { messages } = useLocale();
  const text = messages.property.media;
  const address = property.address?.trim() || "";
  const structuredLocation = getPropertyStructuredLocation(property);
  const mapQuery = getPropertyMapQuery(property);
  const mapEmbedUrl = mapQuery
    ? `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`
    : null;
  const mapLinkUrl = mapQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`
    : null;

  return (
    <section aria-labelledby="location-title" className="border-t border-border pt-10">
      <PropertySectionHeading
        id="location-title"
        eyebrow={text.setting}
        title={text.location}
        description={text.locationDescription}
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="rounded-[6px] border border-border bg-card p-6">
          <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary-text">
            <MapPin size={20} aria-hidden="true" />
          </span>
          <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary-text">
            {text.address}
          </p>
          <p className="mt-2 text-lg leading-7 text-foreground">
            {address ||
              structuredLocation ||
              messages.property.locationNotSpecified}
          </p>
          {address && structuredLocation ? (
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {structuredLocation}
            </p>
          ) : null}

          {mapLinkUrl ? (
            <a
              href={mapLinkUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-text underline-offset-4 hover:underline"
            >
              {text.openMaps}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : null}
        </div>

        <div className="relative min-h-[320px] overflow-hidden rounded-[6px] border border-border bg-muted">
          {mapEmbedUrl ? (
            <iframe
              title={`${text.location}: ${property.title}`}
              src={mapEmbedUrl}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full border-0"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center">
              <MapPin size={24} className="text-muted-foreground" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">
                {text.mapUnavailable}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
