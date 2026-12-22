"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  FileText,
  MapPin,
  Play,
} from "lucide-react";
import { PropertySectionHeading } from "@/components/public/property/property-section-heading";
import PropertyImage from "@/components/public/shared/PropertyImage";
import {
  getPropertyFloorPlans,
  getPropertyLocation,
  getPropertyMapQuery,
} from "@/lib/property-format";
import type { Property } from "@/lib/types/property.types";
import { useLocale } from "@/lib/providers/locale-provider";

interface PropertyMediaProps {
  property: Property;
}

const emptyStateClassName =
  "mt-6 flex flex-col items-start gap-4 rounded-[6px] border border-dashed border-border bg-card/60 p-6 sm:flex-row sm:items-center sm:justify-between";

const emptyIconClassName =
  "flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary-text";

const requestLinkClassName =
  "inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-text underline-offset-4 hover:underline";

export function PropertyFloorPlans({ property }: PropertyMediaProps) {
  const { messages } = useLocale();
  const text = messages.property.media;
  const floorPlans = getPropertyFloorPlans(property);

  return (
    <section aria-labelledby="floor-plans-title" className="border-t border-border pt-10">
      <PropertySectionHeading
        id="floor-plans-title"
        eyebrow={text.layout}
        title={text.floorPlans}
        description={text.floorPlansDescription}
      />

      {floorPlans.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {floorPlans.map((source, index) => (
            <a
              key={source}
              href={source}
              target="_blank"
              rel="noreferrer"
              className="group relative aspect-[4/3] overflow-hidden rounded-[6px] border border-border bg-muted"
            >
              <PropertyImage
                src={source}
                alt={`${property.title} — ${text.floorPlans} ${index + 1}`}
                sizes="(max-width: 768px) 100vw, 50vw"
                imageClassName="object-contain p-4 transition-transform duration-500 group-hover:scale-[1.02]"
                fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
              />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-background/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground backdrop-blur">
                {text.open}
                <ArrowUpRight size={12} aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      ) : (
        <div className={emptyStateClassName}>
          <div className="flex items-start gap-4">
            <span className={emptyIconClassName}>
              <FileText size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-medium text-foreground">
                {text.floorPlansAvailable}
              </p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {text.floorPlanRequest}
              </p>
            </div>
          </div>
          <Link href="#inquiry" className={requestLinkClassName}>
            {text.requestPlans}
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  );
}

export function PropertyVideo({ property }: PropertyMediaProps) {
  const { messages } = useLocale();
  const text = messages.property.media;

  return (
    <section aria-labelledby="video-title" className="border-t border-border pt-10">
      <PropertySectionHeading
        id="video-title"
        eyebrow={text.walkthrough}
        title={text.video}
        description={text.videoDescription}
      />

      {property.videoUrl ? (
        <div className="mt-6 overflow-hidden rounded-[6px] border border-border bg-card">
          <video
            controls
            preload="metadata"
            poster={property.thumbnail ?? undefined}
            className="aspect-video w-full bg-background object-contain"
          >
            <source src={property.videoUrl} />
            {text.videoUnsupported}
          </video>
        </div>
      ) : (
        <div className={emptyStateClassName}>
          <div className="flex items-start gap-4">
            <span className={emptyIconClassName}>
              <Play size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-medium text-foreground">
                {text.privateVideo}
              </p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {text.videoRequest}
              </p>
            </div>
          </div>
          <Link href="#inquiry" className={requestLinkClassName}>
            {text.requestTour}
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  );
}

export function PropertyLocation({ property }: PropertyMediaProps) {
  const { messages } = useLocale();
  const text = messages.property.media;
  const location = getPropertyLocation(property);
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
            {property.address || location || messages.property.locationNotSpecified}
          </p>
          {location && property.address && property.address !== location ? (
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {location}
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
