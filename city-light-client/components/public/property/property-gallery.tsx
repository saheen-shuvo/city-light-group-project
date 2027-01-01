"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImageOff, Images } from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import { PropertyLightbox } from "@/components/public/property/property-lightbox";
import { getPropertyGallery } from "@/lib/property-format";
import type { Property } from "@/lib/types/property.types";
import { useLocale } from "@/lib/providers/locale-provider";

interface PropertyGalleryProps {
  property: Property;
}

const arrowClassName =
  "absolute top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-md transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function PropertyGallery({ property }: PropertyGalleryProps) {
  const { messages } = useLocale();
  const text = messages.property.gallery;
  const images = getPropertyGallery(property);
  const total = images.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // From the sm breakpoint four thumbnails fit, so fewer need no arrows.
  const stripArrowClassName = `${arrowClassName} ${total < 4 ? "sm:hidden" : ""}`;
  const stripRef = useRef<HTMLDivElement>(null);

  /** Shows an image and centres its thumbnail in the strip. */
  function showImage(index: number) {
    const strip = stripRef.current;
    const thumbnail = strip?.children[index];
    setActiveIndex(index);

    if (strip && thumbnail instanceof HTMLElement) {
      // Scroll only the strip: scrollIntoView would also move the page.
      strip.scrollTo({
        left:
          thumbnail.offsetLeft -
          (strip.clientWidth - thumbnail.offsetWidth) / 2,
      });
    }
  }

  if (total === 0) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card px-6 text-center">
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
      <div className="relative overflow-hidden rounded-xl bg-muted">
        <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[2.4/1]">
          <PropertyImage
            src={images[activeIndex]}
            alt={text.photo
              .replace("{title}", property.title)
              .replace("{number}", String(activeIndex + 1))}
            // The photo is contained in a wide box: from lg up even a 16:9
            // one is drawn at about three quarters of the box width.
            sizes="(min-width: 1416px) 980px, (min-width: 1024px) 72vw, 100vw"
            quality={82}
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

          <button
            type="button"
            onClick={() => setIsLightboxOpen(true)}
            className="absolute bottom-4 right-4 z-20 inline-flex items-center gap-2 rounded-full border border-border bg-background/85 px-3 py-2 text-[11px] font-semibold text-foreground backdrop-blur transition-colors hover:bg-muted"
          >
            <Images size={15} aria-hidden="true" />
            <span className="hidden sm:inline">{text.viewAllPhotos}</span>
            <span className="tabular-nums">{total}</span>
          </button>
        </div>
      </div>

      {total > 1 ? (
        <div className="relative mt-4 sm:mt-6">
          <div
            ref={stripRef}
            className="relative flex snap-x gap-3 overflow-x-auto scroll-smooth [scrollbar-width:none] motion-reduce:scroll-auto sm:gap-6"
          >
            {images.map((source, index) => (
              <button
                key={source}
                type="button"
                aria-label={text.viewPhoto.replace("{number}", String(index + 1))}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => showImage(index)}
                className={`relative aspect-[2/1] w-[calc((100%-0.75rem)/2)] shrink-0 snap-start overflow-hidden rounded-xl bg-muted transition-opacity focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ring sm:w-[calc((100%-4.5rem)/4)] ${
                  index === activeIndex ? "opacity-40" : "hover:opacity-80"
                }`}
              >
                <PropertyImage
                  src={source}
                  alt=""
                  sizes="(min-width: 1416px) 312px, (min-width: 640px) 22vw, 50vw"
                  eager={index < 4}
                  imageClassName="object-cover"
                  fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-label={text.previousPhoto}
            onClick={() => showImage((activeIndex - 1 + total) % total)}
            className={`${stripArrowClassName} -left-3 sm:-left-5`}
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={text.nextPhoto}
            onClick={() => showImage((activeIndex + 1) % total)}
            className={`${stripArrowClassName} -right-3 sm:-right-5`}
          >
            <ArrowRight size={20} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <PropertyLightbox
        open={isLightboxOpen}
        onOpenChange={setIsLightboxOpen}
        title={property.title}
        images={images}
        activeIndex={activeIndex}
        onActiveIndexChange={showImage}
      />
    </section>
  );
}
