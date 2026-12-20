"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import SectionHeading from "@/components/public/shared/SectionHeading";
import { usePublicReviews } from "@/hooks/use-public-reviews";
import { useLocale } from "@/lib/providers/locale-provider";
import type { PublicReviewsResult } from "@/lib/types/review.types";

const controlClassName =
  "flex size-10 items-center justify-center rounded-full border border-border bg-card text-primary transition-colors hover:border-primary hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40";

function getScrollStep(track: HTMLDivElement) {
  const first = track.children[0] as HTMLElement | undefined;
  const second = track.children[1] as HTMLElement | undefined;

  if (first && second) {
    return second.offsetLeft - first.offsetLeft;
  }

  return track.clientWidth;
}

export default function ReviewsSection({
  initialData,
}: {
  initialData?: PublicReviewsResult;
}) {
  const { messages } = useLocale();
  const sectionMessages = messages.home.reviews;
  const { data, isPending, isError } = usePublicReviews(
    { limit: 12 },
    initialData,
  );
  const reviews = data?.reviews ?? [];
  const isInitialLoading = isPending && !data;

  const trackRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(3);
  const [currentIndex, setCurrentIndex] = useState(0);
  const maxIndex = Math.max(reviews.length - visibleCount, 0);
  const activeIndex = Math.min(currentIndex, maxIndex);

  useEffect(() => {
    const updateVisibleCount = () => {
      const nextVisible =
        window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1;
      setVisibleCount(nextVisible);
    };

    updateVisibleCount();
    window.addEventListener("resize", updateVisibleCount);

    return () => window.removeEventListener("resize", updateVisibleCount);
  }, []);

  useEffect(() => {
    if (maxIndex <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      const nextIndex = activeIndex >= maxIndex ? 0 : activeIndex + 1;
      const track = trackRef.current;

      if (track) {
        track.scrollTo({
          left: nextIndex * getScrollStep(track),
          behavior: "smooth",
        });
      }

      setCurrentIndex(nextIndex);
    }, 3000);

    return () => window.clearInterval(timer);
  }, [activeIndex, maxIndex]);

  function goToIndex(targetIndex: number) {
    const safeIndex = Math.max(0, Math.min(targetIndex, maxIndex));
    const track = trackRef.current;

    if (!track) {
      return;
    }

    track.scrollTo({
      left: safeIndex * getScrollStep(track),
      behavior: "smooth",
    });
    setCurrentIndex(safeIndex);
  }

  function handleScroll() {
    const track = trackRef.current;

    if (!track) {
      return;
    }

    const step = getScrollStep(track);

    if (step <= 0) {
      return;
    }

    const nextIndex = Math.max(
      0,
      Math.min(Math.round(track.scrollLeft / step), maxIndex),
    );

    setCurrentIndex(nextIndex);
  }

  return (
    <section
      id="reviews"
      className="scroll-mt-24 bg-background px-5 py-24 sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-12 flex flex-col justify-between gap-7 md:mb-14 md:flex-row md:items-end">
          <SectionHeading
            eyebrow={sectionMessages.eyebrow}
            title={sectionMessages.title}
            description={sectionMessages.description}
          />

          {!isInitialLoading && !isError && reviews.length > visibleCount && (
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-label={sectionMessages.previous}
                disabled={activeIndex <= 0}
                onClick={() => goToIndex(activeIndex - 1)}
                className={controlClassName}
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={sectionMessages.next}
                disabled={activeIndex >= maxIndex}
                onClick={() => goToIndex(activeIndex + 1)}
                className={controlClassName}
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {isInitialLoading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="overflow-hidden rounded-[4px] border border-border bg-card"
              >
                <div className="aspect-[1.42] animate-pulse bg-muted" />
              </div>
            ))}
          </div>
        )}

        {!isInitialLoading && !isError && reviews.length > 0 && (
          <>
            <div
              ref={trackRef}
              role="region"
              aria-roledescription="carousel"
              aria-label={sectionMessages.carouselLabel}
              onScroll={handleScroll}
              className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {reviews.map((review, index) => (
                <figure
                  key={review.id}
                  className="group w-full shrink-0 snap-start overflow-hidden rounded-[4px] border border-border bg-card shadow-[0_8px_28px_rgba(26,42,33,0.045)] transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[0_14px_36px_rgba(26,42,33,0.1)] sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]"
                >
                  <div className="relative aspect-[1.42] w-full overflow-hidden bg-muted">
                    <PropertyImage
                      src={review.imageUrl}
                      alt={sectionMessages.imageAlt.replace(
                        "{number}",
                        String(index + 1),
                      )}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      imageClassName="object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                      fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
                    />
                  </div>
                </figure>
              ))}
            </div>

            {maxIndex > 0 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                {Array.from({ length: maxIndex + 1 }, (_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={sectionMessages.goToSlide.replace(
                      "{number}",
                      String(index + 1),
                    )}
                    aria-current={activeIndex === index ? "true" : undefined}
                    onClick={() => goToIndex(index)}
                    className={`h-1.5 rounded-full transition-all ${
                      activeIndex === index
                        ? "w-6 bg-gold"
                        : "w-2.5 bg-border hover:bg-muted-foreground/40"
                    }`}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {!isInitialLoading && (isError || reviews.length === 0) && (
          <div className="mx-auto flex max-w-[560px] flex-col items-center rounded-[4px] border border-dashed border-border bg-card px-6 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
              <Quote size={20} strokeWidth={1.6} aria-hidden="true" />
            </span>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              {sectionMessages.empty}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
