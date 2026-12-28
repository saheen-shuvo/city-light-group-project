"use client";

import { useEffect } from "react";
import "@/styles/about/about-reveal.css";

const TARGETS = ".reveal, .image-reveal, .timeline-stage, .about-count";
const VISIBLE_SHARE = 0.05;

/**
 * Plays each entrance animation once, when the element first comes on screen.
 *
 * Content is visible by default. Only elements still below the screen are
 * marked "pending", so nothing is hidden if this never runs.
 */
export default function ScrollReveal() {
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const observers: IntersectionObserver[] = [];
    const elements = document.querySelectorAll<HTMLElement>(TARGETS);

    for (const element of elements) {
      const { top, height } = element.getBoundingClientRect();

      if (element.dataset.reveal || top < window.innerHeight) {
        continue;
      }

      // 5% of the element, or of the screen if the element is taller than it.
      const threshold =
        VISIBLE_SHARE * Math.min(1, window.innerHeight / Math.max(height, 1));
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
            element.dataset.reveal = "shown";
            observer.disconnect();
          }
        },
        // The tall top margin counts anything already scrolled past as seen,
        // so a fast jump down the page cannot leave content hidden.
        { threshold, rootMargin: "100000px 0px 0px 0px" },
      );

      element.dataset.reveal = "pending";
      observer.observe(element);
      observers.push(observer);
    }

    return () => {
      observers.forEach((observer) => observer.disconnect());
      elements.forEach((element) => {
        if (element.dataset.reveal === "pending") {
          delete element.dataset.reveal;
        }
      });
    };
  }, []);

  return null;
}
