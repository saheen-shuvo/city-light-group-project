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
import type { Property } from "@/types/property.types";

interface PropertyMediaProps {
  property: Property;
}

const emptyStateClassName =
  "mt-6 flex flex-col items-start gap-4 rounded-2xl border border-dashed border-border bg-card/60 p-6 sm:flex-row sm:items-center sm:justify-between";

const emptyIconClassName =
  "flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary";

const requestLinkClassName =
  "inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary underline-offset-4 hover:underline";

export function PropertyFloorPlans({ property }: PropertyMediaProps) {
  const floorPlans = getPropertyFloorPlans(property);

  return (
    <section aria-labelledby="floor-plans-title" className="border-t border-border pt-10">
      <PropertySectionHeading
        id="floor-plans-title"
        eyebrow="Layout"
        title="Floor plans"
        description="Room-by-room layouts help you picture how the space comes together."
      />

      {floorPlans.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {floorPlans.map((source, index) => (
            <a
              key={source}
              href={source}
              target="_blank"
              rel="noreferrer"
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-muted"
            >
              <PropertyImage
                src={source}
                alt={`${property.title} floor plan ${index + 1}`}
                sizes="(max-width: 768px) 100vw, 50vw"
                imageClassName="object-contain p-4 transition-transform duration-500 group-hover:scale-[1.02]"
                fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
              />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-background/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground backdrop-blur">
                Open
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
                Floor plans available on request
              </p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Ask our team for the detailed layout of this residence.
              </p>
            </div>
          </div>
          <Link href="#inquiry" className={requestLinkClassName}>
            Request plans
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  );
}

export function PropertyVideo({ property }: PropertyMediaProps) {
  return (
    <section aria-labelledby="video-title" className="border-t border-border pt-10">
      <PropertySectionHeading
        id="video-title"
        eyebrow="Walkthrough"
        title="Property video"
        description="See the light, proportions, and flow of the home before you visit."
      />

      {property.videoUrl ? (
        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
          <video
            controls
            preload="metadata"
            poster={property.thumbnail ?? undefined}
            className="aspect-video w-full bg-background object-contain"
          >
            <source src={property.videoUrl} />
            Your browser does not support the video tag.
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
                A private video walkthrough is available
              </p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Our team can share a guided tour of the residence on request.
              </p>
            </div>
          </div>
          <Link href="#inquiry" className={requestLinkClassName}>
            Request a tour
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  );
}

export function PropertyLocation({ property }: PropertyMediaProps) {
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
        eyebrow="The setting"
        title="Location"
        description="A closer look at the neighbourhood and how to find the property."
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="rounded-2xl border border-border bg-card p-6">
          <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
            <MapPin size={20} aria-hidden="true" />
          </span>
          <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">
            Address
          </p>
          <p className="mt-2 text-lg leading-7 text-foreground">
            {property.address || location || "Location not specified"}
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
              className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary underline-offset-4 hover:underline"
            >
              Open in Google Maps
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : null}
        </div>

        <div className="relative min-h-[320px] overflow-hidden rounded-2xl border border-border bg-muted">
          {mapEmbedUrl ? (
            <iframe
              title={`Map showing ${property.title}`}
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
                Map details are not available yet.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
