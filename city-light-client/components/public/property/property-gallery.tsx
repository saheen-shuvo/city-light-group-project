"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand, ImageOff, Images } from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import { PropertyLightbox } from "@/components/public/property/property-lightbox";
import {
  getPropertyGallery,
} from "@/lib/property-format";
import type { Property } from "@/lib/types/property.types";
import { useLocale } from "@/lib/providers/locale-provider";

interface PropertyGalleryProps {
  property: Property;
}

const arrowClassName =
  "absolute top-1/2 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/85 text-foreground opacity-100 backdrop-blur transition-all hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100";

export function PropertyGallery({ property }: PropertyGalleryProps) {
  const { messages } = useLocale();
  const text = messages.property.gallery;
  const images = getPropertyGallery(property);
  const total = images.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  function showPrevious() {
    setActiveIndex((current) => (current - 1 + total) % total);
  }

  function showNext() {
    setActiveIndex((current) => (current + 1) % total);
  }

  if (total === 0) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-[6px] border border-border bg-card px-6 text-center">
        <ImageOff size={28} className="text-muted-foreground" aria-hidden="true" />
        <p className="text-sm font-medium text-foreground">
          {text.comingSoon}
        </p>
        <p className="max-w-sm text-sm leading-6 text-muted-foreground">
          {text.contactForViewing}
        </p>
      </div>
    );
  }

  return (
    <section aria-label={text.photoGallery.replace("{title}", property.title)}>
      <div className="group relative overflow-hidden rounded-[6px] border border-border bg-muted">
        <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[16/9]">
          <PropertyImage
            src={images[activeIndex]}
            alt={text.photo
              .replace("{title}", property.title)
              .replace("{number}", String(activeIndex + 1))}
            sizes="(max-width: 1024px) 100vw, 1320px"
            imageClassName="object-contain"
            fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
            priority
          />

          <button
            type="button"
            aria-label={text.openFullScreen}
            onClick={() => setIsLightboxOpen(true)}
            className="absolute inset-0 z-10 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ring"
          />

          <div className="absolute left-4 top-4 z-20 flex flex-wrap gap-2">
            <span className="rounded-full border border-primary/30 bg-primary/15 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-text backdrop-blur">
              {messages.property.statuses[property.status]}
            </span>
            {property.isFeatured ? (
              <span className="rounded-full bg-primary px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-foreground">
                {messages.propertyCard.featured}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setIsLightboxOpen(true)}
            className="absolute right-4 top-4 z-20 inline-flex items-center gap-2 rounded-full border border-border bg-background/85 px-3 py-2 text-[11px] font-semibold text-foreground backdrop-blur transition-colors hover:bg-muted"
          >
            <Images size={15} aria-hidden="true" />
            <span className="hidden sm:inline">{text.viewAllPhotos}</span>
            <span className="tabular-nums">{total}</span>
          </button>

          {total > 1 ? (
            <>
              <button
                type="button"
                aria-label={text.previousPhoto}
                onClick={showPrevious}
                className={`${arrowClassName} left-3 sm:left-5`}
              >
                <ChevronLeft size={22} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={text.nextPhoto}
                onClick={showNext}
                className={`${arrowClassName} right-3 sm:right-5`}
              >
                <ChevronRight size={22} aria-hidden="true" />
              </button>
            </>
          ) : null}

          <div className="absolute bottom-4 left-4 z-20 inline-flex items-center gap-2 rounded-full border border-border bg-background/85 px-3 py-1.5 text-[11px] font-medium text-foreground backdrop-blur">
            <Expand size={13} aria-hidden="true" />
            <span className="tabular-nums" aria-live="polite">
              {activeIndex + 1} / {total}
            </span>
          </div>
        </div>
      </div>

      {total > 1 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((source, index) => (
            <button
              key={source}
              type="button"
              aria-label={text.viewPhoto.replace("{number}", String(index + 1))}
              aria-current={index === activeIndex ? "true" : undefined}
              onClick={() => setActiveIndex(index)}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-[6px] border bg-muted transition-opacity sm:h-20 sm:w-28 ${
                index === activeIndex
                  ? "border-primary opacity-100"
                  : "border-border opacity-55 hover:opacity-100"
              }`}
            >
              <PropertyImage
                src={source}
                alt=""
                sizes="112px"
                imageClassName="object-contain"
                fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
              />
            </button>
          ))}
        </div>
      ) : null}

      <PropertyLightbox
        open={isLightboxOpen}
        onOpenChange={setIsLightboxOpen}
        title={property.title}
        images={images}
        activeIndex={activeIndex}
        onActiveIndexChange={setActiveIndex}
      />
    </section>
  );
}
