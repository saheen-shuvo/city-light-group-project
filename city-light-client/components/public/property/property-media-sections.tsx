"use client";

import { useState } from "react";
import { ArrowUpRight, Expand, Play } from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import { PropertyLightbox } from "@/components/public/property/property-lightbox";
import {
  PropertySectionHeading,
  sectionActionClassName,
} from "@/components/public/property/property-section-heading";
import {
  getPropertyFloorPlans,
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

  if (!mapQuery) {
    return null;
  }

  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;
  const mapLinkUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  return (
    <section aria-labelledby="location-title" className="reveal border-t border-border pt-10">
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

      <div className="relative mt-6 aspect-[4/3] overflow-hidden rounded-[6px] bg-muted sm:aspect-[16/8]">
        <iframe
          title={`${text.location}: ${property.title}`}
          src={mapEmbedUrl}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 h-full w-full border-0"
        />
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
        title={text.title}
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
        title={text.title}
      />

      <div className="relative mt-6 aspect-video overflow-hidden rounded-[6px] bg-muted">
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
