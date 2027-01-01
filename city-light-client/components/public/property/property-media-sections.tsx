"use client";

import { useState } from "react";
import { ArrowUpRight, Expand, MapPin, Play } from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import { PropertyLightbox } from "@/components/public/property/property-lightbox";
import {
  PropertySectionHeading,
  sectionActionClassName,
} from "@/components/public/property/property-section-heading";
import {
  getPropertyCoverImage,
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
  const mapQuery = getPropertyMapQuery(property);
  const address = getPropertyLocation(property);
  const coverImage = getPropertyCoverImage(property);

  if (!mapQuery) {
    return null;
  }

  const hasPosition = Boolean(property.latitude && property.longitude);
  const mapEmbedUrl = hasPosition
    ? `https://www.google.com/maps?ll=${encodeURIComponent(mapQuery)}&z=16&output=embed`
    : `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;
  const mapLinkUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  return (
    <section aria-labelledby="location-title" className="reveal">
      <PropertySectionHeading
        id="location-title"
        title={text.location}
        action={
          <a
            href={mapLinkUrl}
            target="_blank"
            rel="noreferrer"
            className={sectionActionClassName}
          >
            {text.openMaps}
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        }
      />

      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
        <div className="relative aspect-[4/3] bg-muted sm:aspect-[2/1]">
          <iframe
            title={`${text.location}: ${property.title}`}
            src={mapEmbedUrl}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0"
          />
          {hasPosition ? (
            <a
              href={mapLinkUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`${text.openMaps}: ${property.title}`}
              className="absolute inset-0 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ring"
            >
              <span className="absolute left-2 top-2 block w-64 max-w-[calc(100%-1rem)] rounded-md bg-white px-3 py-2 text-neutral-900 shadow-md">
                <span className="block truncate text-sm font-semibold">
                  {property.title}
                </span>
                {address ? (
                  <span className="block truncate text-xs text-neutral-600 sm:whitespace-normal">
                    {address}
                  </span>
                ) : null}
                <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-blue-700">
                  {text.openMaps}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </span>
              </span>
              <MapPin
                size={40}
                className="absolute bottom-1/2 left-1/2 -mb-[3px] -translate-x-1/2 fill-red-600 text-white drop-shadow"
                aria-hidden="true"
              />
            </a>
          ) : null}
        </div>

        {address ? (
          <div className="flex items-center gap-4 border-t border-border p-4">
            {coverImage ? (
              <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                <PropertyImage
                  src={coverImage}
                  alt=""
                  // Cover fit in a square: a 4:3 photo is drawn wider than the box.
                  sizes="86px"
                  imageClassName="object-cover"
                  fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
                />
              </div>
            ) : null}
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <MapPin size={15} className="text-gold" aria-hidden="true" />
                {messages.property.labels.address}
              </p>
              <p className="mt-1 break-words text-sm leading-6 text-muted-foreground">
                {address}
              </p>
            </div>
          </div>
        ) : null}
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
      className="reveal"
    >
      <PropertySectionHeading
        id="floor-plans-title"
        title={text.title}
      />

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {plans.map((source, index) => (
          <li key={source}>
            <button
              type="button"
              aria-label={text.view.replace("{number}", String(index + 1))}
              onClick={() => {
                setActiveIndex(index);
                setIsOpen(true);
              }}
              className="group relative block aspect-[9/10] w-full cursor-zoom-in overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <PropertyImage
                src={source}
                alt=""
                sizes="(min-width: 1280px) 180px, (min-width: 1024px) 260px, 50vw"
                quality={82}
                imageClassName="object-contain p-2 transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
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
        originalSize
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
      className="reveal"
    >
      <PropertySectionHeading
        id="property-video-title"
        title={text.title}
      />

      <div className="relative mt-6 aspect-video overflow-hidden rounded-xl bg-muted">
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
