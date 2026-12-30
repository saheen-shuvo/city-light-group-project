"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ImageOff, Quote, X, ZoomIn } from "lucide-react";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogDescription,
  DialogPortal,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";
import PropertyImage from "@/components/public/shared/PropertyImage";
import SectionHeading from "@/components/public/shared/SectionHeading";
import { usePublicReviews } from "@/hooks/use-public-reviews";
import { useLocale } from "@/lib/providers/locale-provider";
import type { PublicReviewsResult } from "@/lib/types/review.types";
import "@/styles/home/reviews.css";

const controlClassName =
  "flex size-10 items-center justify-center rounded-full border border-border bg-card text-primary-text transition-all duration-300 hover:scale-105 hover:border-primary hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40";

function ReviewCardImage({
  src,
  alt,
  sizes,
}: {
  src: string;
  alt: string;
  sizes: string;
}) {
  const [failed, setFailed] = useState(false);
  const source = src.trim();

  if (!source || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex min-h-[220px] w-full items-center justify-center bg-muted text-muted-foreground"
      >
        <ImageOff size={28} aria-hidden="true" className="opacity-50" />
      </div>
    );
  }

  return (
    <Image
      src={source}
      alt={alt}
      // Reserves a square until the picture loads and gives its own shape.
      width={800}
      height={800}
      sizes={sizes}
      unoptimized={!source.startsWith("/")}
      onError={() => setFailed(true)}
      className="review-card__image block h-auto w-full object-contain"
    />
  );
}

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
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [visibleCount, setVisibleCount] = useState(4);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);
  const maxIndex = Math.max(reviews.length - visibleCount, 0);
  const activeIndex = Math.min(currentIndex, maxIndex);
  const activeReview =
    activeImageIndex !== null ? reviews[activeImageIndex] : undefined;

  useEffect(() => {
    const updateVisibleCount = () => {
      const nextVisible =
        window.innerWidth >= 768 ? 4 : window.innerWidth >= 640 ? 2 : 1;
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

  useEffect(() => {
    if (activeImageIndex === null) {
      return;
    }

    thumbRefs.current[activeImageIndex]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activeImageIndex]);

  useEffect(() => {
    if (activeImageIndex === null || reviews.length < 2) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
        return;
      }

      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;

      setActiveImageIndex((current) => {
        if (current === null) {
          return current;
        }

        return (current + direction + reviews.length) % reviews.length;
      });
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeImageIndex, reviews.length]);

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

  function showReviewImage(offset: number) {
    setActiveImageIndex((current) => {
      if (current === null || reviews.length < 2) {
        return current;
      }

      return (current + offset + reviews.length) % reviews.length;
    });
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
          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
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
              className="flex snap-x snap-mandatory items-start gap-5 overflow-x-auto scroll-smooth pb-3 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {reviews.map((review, index) => (
                <figure
                  key={review.id}
                  className="review-card w-full shrink-0 snap-start overflow-hidden rounded-lg border border-gold/40 bg-card shadow-[0_10px_30px_-18px_rgba(20,38,31,0.3)] sm:w-[calc((100%-1.25rem)/2)] md:w-[calc((100%-3.75rem)/4)]"
                >
                  <button
                    type="button"
                    onClick={() => setActiveImageIndex(index)}
                    aria-label={sectionMessages.openImage.replace(
                      "{number}",
                      String(index + 1),
                    )}
                    className="review-card__media relative block w-full cursor-zoom-in overflow-hidden bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  >
                    <ReviewCardImage
                      src={review.imageUrl}
                      alt={sectionMessages.imageAlt.replace(
                        "{number}",
                        String(index + 1),
                      )}
                      sizes="(min-width: 1416px) 315px, (min-width: 768px) 23vw, (min-width: 640px) 46vw, 100vw"
                    />
                    <span
                      aria-hidden="true"
                      className="review-card__overlay pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-black/5 to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="review-card__zoom pointer-events-none absolute bottom-3 right-3 flex size-9 items-center justify-center rounded-full border border-white/25 bg-white/90 text-primary shadow-lg backdrop-blur"
                    >
                      <ZoomIn size={16} aria-hidden="true" />
                    </span>
                  </button>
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
                    className={`h-1.5 rounded-full transition-all duration-300 ${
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
            <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary-text">
              <Quote size={20} strokeWidth={1.6} aria-hidden="true" />
            </span>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              {sectionMessages.empty}
            </p>
          </div>
        )}
      </div>

      <Dialog
        open={activeImageIndex !== null}
        onOpenChange={(open) => {
          if (!open) {
            setActiveImageIndex(null);
          }
        }}
      >
        {activeReview && activeImageIndex !== null ? (
          <DialogPortal>
            <DialogBackdrop className="review-lightbox__backdrop" />
            <DialogPopup className="review-lightbox__dialog">
              <DialogTitle className="sr-only">
                {sectionMessages.imageDialogTitle.replace(
                  "{number}",
                  String(activeImageIndex + 1),
                )}
              </DialogTitle>
              <DialogDescription className="sr-only">
                {sectionMessages.imageDialogDescription}
              </DialogDescription>

              <div className="review-lightbox__frame">
                <div className="review-lightbox__media">
                  <div
                    key={activeReview.id}
                    className="review-lightbox__image-wrap"
                  >
                    <PropertyImage
                      src={activeReview.imageUrl}
                      alt={sectionMessages.imageAlt.replace(
                        "{number}",
                        String(activeImageIndex + 1),
                      )}
                      sizes="(min-width: 1044px) 960px, 92vw"
                      quality={82}
                      imageClassName="review-lightbox__image object-contain"
                      fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
                    />
                  </div>
                  <span
                    aria-hidden="true"
                    className="review-lightbox__vignette"
                  />

                  <DialogClose
                    render={
                      <button
                        type="button"
                        aria-label={sectionMessages.closeImage}
                        className="review-lightbox__control review-lightbox__close"
                      />
                    }
                  >
                    <X size={18} aria-hidden="true" />
                  </DialogClose>

                  {reviews.length > 1 ? (
                    <>
                      <button
                        type="button"
                        aria-label={sectionMessages.previous}
                        onClick={() => showReviewImage(-1)}
                        className="review-lightbox__control review-lightbox__nav review-lightbox__nav--prev"
                      >
                        <ChevronLeft size={22} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={sectionMessages.next}
                        onClick={() => showReviewImage(1)}
                        className="review-lightbox__control review-lightbox__nav review-lightbox__nav--next"
                      >
                        <ChevronRight size={22} aria-hidden="true" />
                      </button>
                    </>
                  ) : null}

                  <p className="review-lightbox__counter" aria-live="polite">
                    <span>{String(activeImageIndex + 1).padStart(2, "0")}</span>
                    <span className="review-lightbox__counter-sep">/</span>
                    <span>{String(reviews.length).padStart(2, "0")}</span>
                  </p>
                </div>

                {reviews.length > 1 ? (
                  <div
                    className="review-lightbox__queue"
                    aria-label={sectionMessages.carouselLabel}
                  >
                    {reviews.map((review, index) => (
                      <button
                        key={review.id}
                        ref={(node) => {
                          thumbRefs.current[index] = node;
                        }}
                        type="button"
                        onClick={() => setActiveImageIndex(index)}
                        aria-label={sectionMessages.goToSlide.replace(
                          "{number}",
                          String(index + 1),
                        )}
                        aria-current={
                          activeImageIndex === index ? "true" : undefined
                        }
                        className="review-lightbox__thumb"
                      >
                        <PropertyImage
                          src={review.imageUrl}
                          alt=""
                          sizes="80px"
                          imageClassName="object-contain"
                          fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
                        />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </DialogPopup>
          </DialogPortal>
        ) : null}
      </Dialog>
    </section>
  );
}
