"use client";

import Image from "next/image";
import { useEffect, useState, type TransitionEvent } from "react";

const images = [
  "/images/banner/building-1.jpg",
  "/images/banner/building-2.jpg",
  "/images/banner/building-3.jpg",
  "/images/banner/building-4.jpg",
  "/images/banner/building-5.jpg",
];

export default function HeroCarousel() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [transitionEnabled, setTransitionEnabled] = useState(true);
  const slides = [...images, images[0]];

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

    const interval = window.setInterval(() => {
      setActiveSlide((current) => current + 1);
    }, 2000);

    return () => window.clearInterval(interval);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (transitionEnabled) {
      return;
    }

    const timeout = window.setTimeout(() => setTransitionEnabled(true), 20);
    return () => window.clearTimeout(timeout);
  }, [transitionEnabled]);

  function handleTransitionEnd(event: TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || activeSlide !== images.length) {
      return;
    }

    setTransitionEnabled(false);
    setActiveSlide(0);
  }

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        data-testid="hero-carousel-track"
        onTransitionEnd={handleTransitionEnd}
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
            <Image
              src={src}
              alt=""
              fill
              sizes="100vw"
              priority={index === 0}
              loading={index < 2 ? "eager" : "lazy"}
              className="object-cover object-center"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
