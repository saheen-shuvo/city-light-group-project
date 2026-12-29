"use client";

import { useState } from "react";
import { ArrowUpRight, Expand, MapPin, Play } from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import { PropertyLightbox } from "@/components/public/property/property-lightbox";
import { PropertySectionHeading } from "@/components/public/property/property-section-heading";
import {
  getPropertyFloorPlans,
  getPropertyLocation,
  getPropertyMapQuery,
  getYouTubeVideoId,
} from "@/lib/property-format";
import type { Property } from "@/lib/types/property.types";
import { useLocale } from "@/lib/providers/locale-provider";

interface PropertyMediaProps {
  property: Property;
}

export function PropertyLocation({ property }: PropertyMediaProps) {
  const { messages } = useLocale();
  const text = messages.property.media;
  const location = getPropertyLocation(property);
  const mapQuery = getPropertyMapQuery(property);

  if (!mapQuery) {
    return null;
  }

  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;
  const mapLinkUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  return (
    <section aria-labelledby="location-title" className="reveal border-t border-border pt-10">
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
          {location ? (
            <>
              <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary-text">
                {text.address}
              </p>
              <p className="mt-2 text-lg leading-7 text-foreground">
                {location}
              </p>
            </>
          ) : null}

          <a
            href={mapLinkUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-text underline-offset-4 hover:underline"
          >
            {text.openMaps}
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>

        <div className="relative min-h-[320px] overflow-hidden rounded-[6px] border border-border bg-muted">
          <iframe
            title={`${text.location}: ${property.title}`}
            src={mapEmbedUrl}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
      </div>
    </section>
  );
}

export function PropertyFloorPlans({ property }: PropertyMediaProps) {
  const { messages } = useLocale();
  const text = messages.property.floorPlans;
  const plans = getPropertyFloorPlans(property);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  if (plans.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="floor-plans-title"
      className="reveal border-t border-border pt-10"
    >
      <PropertySectionHeading
        id="floor-plans-title"
        eyebrow={text.eyebrow}
        title={text.title}
        description={text.description}
      />

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {plans.map((source, index) => (
          <li key={source}>
            <button
              type="button"
              aria-label={text.view.replace("{number}", String(index + 1))}
              onClick={() => {
                setActiveIndex(index);
                setIsOpen(true);
              }}
              className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-[6px] border border-border bg-card transition-colors hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <PropertyImage
                src={source}
                alt=""
                sizes="(max-width: 1024px) 50vw, 280px"
                imageClassName="object-contain p-2 transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
                optimize
              />
              <span className="absolute bottom-2 right-2 flex size-8 items-center justify-center rounded-full border border-border bg-background/85 text-foreground backdrop-blur">
                <Expand size={14} aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <PropertyLightbox
        open={isOpen}
        onOpenChange={setIsOpen}
        title={`${property.title} – ${text.title}`}
        images={plans}
        activeIndex={activeIndex}
        onActiveIndexChange={setActiveIndex}
        altTemplate={text.plan.replace("{title}", property.title)}
      />
    </section>
  );
}

export function PropertyVideo({ property }: PropertyMediaProps) {
  const { messages } = useLocale();
  const text = messages.property.video;
  const videoId = getYouTubeVideoId(property.videoUrl);
  const [isPlaying, setIsPlaying] = useState(false);

  if (!videoId) {
    return null;
  }

  return (
    <section
      aria-labelledby="property-video-title"
      className="reveal border-t border-border pt-10"
    >
      <PropertySectionHeading
        id="property-video-title"
        eyebrow={text.eyebrow}
        title={text.title}
        description={text.description}
      />

      <div className="relative mt-6 aspect-video overflow-hidden rounded-[6px] border border-border bg-muted">
        {isPlaying ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
            title={text.frameTitle.replace("{title}", property.title)}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            aria-label={text.play.replace("{title}", property.title)}
            onClick={() => setIsPlaying(true)}
            className="group absolute inset-0 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ring"
          >
            <PropertyImage
              src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
              alt=""
              sizes="(max-width: 1024px) 100vw, 880px"
              imageClassName="object-cover"
              fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
            />
            <span className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl transition-colors group-hover:bg-primary-hover">
              <Play size={24} fill="currentColor" aria-hidden="true" />
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
