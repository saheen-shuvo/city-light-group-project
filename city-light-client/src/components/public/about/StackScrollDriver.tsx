"use client";

import { useEffect } from "react";

/**
 * Drives the stacked leadership cards.
 *
 * For each card it publishes `--cover` (0 → 1): how far the *next* card has
 * travelled up to cover it. That value is a straight, uncapped linear function
 * of the scroll position, so the depth effect (scale + shade in
 * `about-stack.css`) follows the scrollbar one-to-one instead of snapping when
 * a card pins.
 *
 * No animation library: one passive scroll listener throttled with
 * requestAnimationFrame. When the StickyStack is inert — narrow viewports, or
 * `prefers-reduced-motion` — every card is reset to `--cover: 0`.
 */
export default function StackScrollDriver() {
  useEffect(() => {
    const stack = document.querySelector<HTMLElement>(".about-stack");
    if (!stack) return;

    const cards = Array.from(
      stack.querySelectorAll<HTMLElement>(".about-stack__card"),
    );
    if (cards.length === 0) return;

    const stickyQuery = window.matchMedia("(min-width: 768px)");
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let frame = 0;
    let pinnedTops: number[] = [];

    const measure = () => {
      // Sticky `top` resolves to pixels, e.g. "124px".
      pinnedTops = cards.map((card) => {
        const top = Number.parseFloat(window.getComputedStyle(card).top);
        return Number.isFinite(top) ? top : 0;
      });
    };

    const reset = () => {
      for (const card of cards) card.style.setProperty("--cover", "0");
    };

    const update = () => {
      frame = 0;

      if (!stickyQuery.matches || reducedQuery.matches) {
        reset();
        return;
      }

      const viewport = window.innerHeight;

      for (let index = 0; index < cards.length; index += 1) {
        const next = cards[index + 1];
        if (!next) {
          cards[index].style.setProperty("--cover", "0");
          continue;
        }

        // The incoming card travels from the bottom edge of the viewport up to
        // its sticky offset; that journey is the progress of the cover.
        const nextTop = next.getBoundingClientRect().top;
        const nextPinned = pinnedTops[index + 1] ?? 0;
        const travel = viewport - nextPinned;
        const progress = travel > 0 ? (viewport - nextTop) / travel : 0;

        cards[index].style.setProperty(
          "--cover",
          Math.min(Math.max(progress, 0), 1).toFixed(4),
        );
      }
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    const onResize = () => {
      measure();
      update();
    };

    measure();
    update();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    stickyQuery.addEventListener("change", onResize);
    reducedQuery.addEventListener("change", onResize);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      stickyQuery.removeEventListener("change", onResize);
      reducedQuery.removeEventListener("change", onResize);
      reset();
    };
  }, []);

  return null;
}
