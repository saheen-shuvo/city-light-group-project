"use client";

import { useEffect } from "react";

/**
 * Scroll-driven leadership deck.
 *
 * The section is taller than the viewport; as the user scrolls through it this
 * driver turns the scroll position into a continuous "position" between the
 * cards (0 → cards - 1) and places every card from it:
 *
 *   - cards still to come wait one card-height below and rise as position grows
 *   - the active card sits in place
 *   - cards already seen lift and shrink a little behind the active one
 *
 * Because the value is continuous and written on every scroll frame, the deck
 * moves 1:1 with the scrollbar in both directions — there is no pinned "stuck"
 * phase and no jump when it reverses. One passive scroll listener, throttled
 * with requestAnimationFrame; no animation library.
 */
export default function LeadershipDeckDriver() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>(
      "[data-leadership-deck]",
    );
    if (!section) return;

    const cards = Array.from(
      section.querySelectorAll<HTMLElement>(".leadership-deck__card"),
    );
    if (cards.length === 0) return;

    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let frame = 0;
    const last = cards.length - 1;

    const reset = () => {
      for (const card of cards) {
        card.style.transform = "";
        card.style.zIndex = "";
        card.style.opacity = "";
        card.removeAttribute("inert");
      }
    };

    const update = () => {
      frame = 0;

      if (!desktopQuery.matches || reducedQuery.matches) {
        reset();
        return;
      }

      const viewport = window.innerHeight;
      const track = section.offsetHeight - viewport;
      if (track <= 0) {
        reset();
        return;
      }

      const travelled = Math.min(
        Math.max(-section.getBoundingClientRect().top, 0),
        track,
      );
      // Continuous position in card units: 0 = first card, last = final card.
      const position = (travelled / track) * last;
      const activeIndex = Math.round(position);

      cards.forEach((card, index) => {
        const distance = index - position;

        if (distance > 0) {
          // Waiting below the deck, sliding up as the position approaches.
          card.style.transform = `translate3d(0, ${(distance * 104).toFixed(2)}%, 0) scale(${(
            1 - distance * 0.02
          ).toFixed(4)})`;
        } else {
          // Already shown: lift a touch and shrink as later cards come over.
          card.style.transform = `translate3d(0, ${(distance * 30).toFixed(2)}px, 0) scale(${(
            1 + distance * 0.045
          ).toFixed(4)})`;
        }

        // The rising card paints above the one it is covering.
        card.style.zIndex = String(1000 + Math.round(distance * 100));
        card.style.opacity = "1";

        // Keep keyboard focus inside the card that is actually on screen.
        if (index === activeIndex) {
          card.removeAttribute("inert");
        } else {
          card.setAttribute("inert", "");
        }
      });
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    const onResize = () => update();

    update();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    desktopQuery.addEventListener("change", onResize);
    reducedQuery.addEventListener("change", onResize);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      desktopQuery.removeEventListener("change", onResize);
      reducedQuery.removeEventListener("change", onResize);
      reset();
    };
  }, []);

  return null;
}
