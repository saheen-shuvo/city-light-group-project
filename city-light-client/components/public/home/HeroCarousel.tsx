"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const images = [
  "/images/banner/building-1.webp",
  "/images/banner/building-2.webp",
  "/images/banner/building-3.webp",
  "/images/banner/building-4.webp",
  "/images/banner/building-5.webp",
];

const SLIDE_INTERVAL_MS = 2000;
const TRANSITION_DURATION_MS = 700;

export default function HeroCarousel() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [transitionEnabled, setTransitionEnabled] = useState(true);
  const slides = [...images, images[0]];
  // Each slide is downloaded one step before it is shown, and then kept.
  const [loadedUpTo, setLoadedUpTo] = useState(1);
  if (activeSlide + 1 > loadedUpTo) {
    setLoadedUpTo(activeSlide + 1);
  }

  useEffect(() => {
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const updateMotionPreference = () =>
      setPrefersReducedMotion(motionPreference.matches);

    updateMotionPreference();
    motionPreference.addEventListener("change", updateMotionPreference);
    return () =>
      motionPreference.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    if (activeSlide === images.length) {
      // The extra slide is a clone of the first image. Once its slide-in
      // transition finishes, snap back to the real first slide without
      // animating. Using a timer instead of transitionend keeps the loop
      // running even if the transition is interrupted or the tab is hidden.
      const timeout = window.setTimeout(() => {
        setTransitionEnabled(false);
        setActiveSlide(0);
      }, TRANSITION_DURATION_MS);

      return () => window.clearTimeout(timeout);
    }

    const timeout = window.setTimeout(() => {
      setActiveSlide((current) => current + 1);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearTimeout(timeout);
  }, [activeSlide, prefersReducedMotion]);

  useEffect(() => {
    if (transitionEnabled) {
      return;
    }

    // Re-enable the transition only after the snapped frame has painted so
    // the loop never jumps backwards across all slides.
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => setTransitionEnabled(true));
    });

    return () => window.cancelAnimationFrame(frame);
  }, [transitionEnabled]);

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        data-testid="hero-carousel-track"
        className={`flex h-full w-full ${
          transitionEnabled && !prefersReducedMotion
            ? "transition-transform duration-700 ease-in-out"
            : ""
        }`}
        style={{ transform: `translateX(-${activeSlide * 100}%)` }}
      >
        {slides.map((src, index) => (
          <div
            key={`${src}-${index}`}
            className="relative h-full w-full shrink-0"
          >
            {index <= loadedUpTo ? (
              <Image
                src={src}
                alt=""
                fill
                sizes="100vw"
                preload={index === 0}
                fetchPriority={index === 0 ? "auto" : "low"}
                loading={index === 0 ? undefined : "eager"}
                className="object-cover object-center"
              />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
