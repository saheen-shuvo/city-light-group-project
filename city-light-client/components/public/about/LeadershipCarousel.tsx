"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Mail,
  Pause,
  Phone,
  Play,
  UserRound,
} from "lucide-react";
import type { LeadershipProfile } from "@/lib/people";
import type { Messages } from "@/lib/i18n";
import "@/styles/about/about-carousel.css";
import "@/styles/about/about-reveal.css";
import "@/styles/about/portrait-placeholder.css";

type LeadershipMessages = Messages["aboutPage"]["leadership"];

interface LeadershipCarouselProps {
  profiles: LeadershipProfile[];
  messages: LeadershipMessages;
  /** Section heading, shown beside the controls on wider screens. */
  heading: ReactNode;
}

const DRAG_THRESHOLD = 60;
const AUTOPLAY_INTERVAL_MS = 2000;
/** Keep in sync with the transition in `about-carousel.css`. */
const TRANSITION_MS = 550;

function fillTemplate(template: string, values: Record<string, string>) {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, value),
    template,
  );
}

/**
 * Places the incoming slide on the side it should enter from, so the loop and
 * changes of direction always move the right way. Call the returned function
 * once the slide is active to let the CSS transition bring it in.
 */
function parkSlide(slide: Element | undefined, direction: 1 | -1) {
  if (!(slide instanceof HTMLElement)) {
    return () => {};
  }

  slide.style.transition = "none";
  slide.style.transform = `translateX(${direction * 100}%)`;
  // Commit the starting position before the class change.
  void slide.offsetWidth;

  return () => {
    slide.style.transition = "";
    slide.style.transform = "";
  };
}

const arrowClassName =
  "flex size-11 cursor-pointer items-center justify-center rounded-full border border-gold/50 text-gold transition-colors duration-200 hover:border-gold hover:bg-gold hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold dark:hover:text-gold-foreground";

export default function LeadershipCarousel({
  profiles,
  messages,
  heading,
}: LeadershipCarouselProps) {
  const total = profiles.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [leavingIndex, setLeavingIndex] = useState<number | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const pointerStart = useRef<{
    x: number;
    y: number;
    pointerId: number;
  } | null>(null);
  const dragDelta = useRef(0);
  const dragging = useRef(false);
  const regionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Autoplay: what the visitor asked for, and the reasons to hold it.
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  /** A touch on the carousel holds it until the visitor touches elsewhere. */
  const [isTouchHeld, setIsTouchHeld] = useState(false);
  const [canAutoplay, setCanAutoplay] = useState(false);
  const showsPlaying = isPlaying && !isTouchHeld;
  const isRunning =
    total > 1 &&
    canAutoplay &&
    showsPlaying &&
    !isHovered &&
    !isFocused &&
    !isDragging;

  useEffect(() => {
    if (leavingIndex === null) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setLeavingIndex(null);
    }, TRANSITION_MS);

    return () => window.clearTimeout(timeout);
  }, [leavingIndex]);

  // Only run on screen, in the active tab and without reduced motion.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) {
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isInView = false;
    const update = () =>
      setCanAutoplay(
        isInView && !document.hidden && !reducedMotion.matches,
      );

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
        update();
      },
      { threshold: 0.25 },
    );

    observer.observe(stage);
    document.addEventListener("visibilitychange", update);
    reducedMotion.addEventListener("change", update);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      reducedMotion.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!isTouchHeld) {
      return;
    }

    const release = (event: PointerEvent) => {
      if (!regionRef.current?.contains(event.target as Node)) {
        setIsTouchHeld(false);
      }
    };

    document.addEventListener("pointerdown", release);
    return () => document.removeEventListener("pointerdown", release);
  }, [isTouchHeld]);

  const activeProfile = profiles[activeIndex];
  const activeDesignation = messages.roles[activeProfile.role];

  function goTo(targetIndex: number, nextDirection: 1 | -1) {
    if (total < 2) {
      return;
    }

    const nextIndex = ((targetIndex % total) + total) % total;

    if (nextIndex === activeIndex) {
      return;
    }

    const release = parkSlide(
      stageRef.current?.children[nextIndex],
      nextDirection,
    );

    flushSync(() => {
      setDirection(nextDirection);
      setLeavingIndex(activeIndex);
      setActiveIndex(nextIndex);
    });

    release();
  }

  function toggleAutoplay() {
    if (showsPlaying) {
      setIsPlaying(false);
      return;
    }

    // An explicit "play" wins over the pointer or focus resting on the button.
    setIsPlaying(true);
    setIsTouchHeld(false);
    setIsHovered(false);
    setIsFocused(false);
  }

  function handleFocus(event: FocusEvent<HTMLDivElement>) {
    // A mouse click also focuses the button; only keyboard focus should hold.
    setIsFocused(event.target.matches(":focus-visible"));
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsFocused(false);
    }
  }

  function handleRegionPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    const isToggle = (event.target as HTMLElement).closest(
      "[data-autoplay-toggle]",
    );

    if (event.pointerType !== "mouse" && !isToggle) {
      setIsTouchHeld(true);
    }
  }

  function goPrev() {
    goTo(activeIndex - 1, -1);
  }

  function goNext() {
    goTo(activeIndex + 1, 1);
  }

  const advance = useEffectEvent(() => goNext());

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const timeout = window.setTimeout(advance, AUTOPLAY_INTERVAL_MS);
    return () => window.clearTimeout(timeout);
  }, [isRunning, activeIndex]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0, -1);
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(total - 1, 1);
    }
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    const target = event.target as HTMLElement | null;

    // Let arrows, dots, and links handle their own clicks.
    if (target?.closest("a, button")) {
      return;
    }

    pointerStart.current = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId,
    };
    dragDelta.current = 0;
    dragging.current = false;
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const start = pointerStart.current;

    if (!start || start.pointerId !== event.pointerId) {
      return;
    }

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;

    if (!dragging.current) {
      if (Math.abs(deltaX) < 8 || Math.abs(deltaX) < Math.abs(deltaY)) {
        return;
      }

      dragging.current = true;
      setIsDragging(true);
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }

    dragDelta.current = deltaX;
    setDragOffset(deltaX * 0.45);
  }

  function finishPointerDrag(
    event: ReactPointerEvent<HTMLDivElement>,
    cancelled = false,
  ) {
    const start = pointerStart.current;

    if (!start || start.pointerId !== event.pointerId) {
      return;
    }

    pointerStart.current = null;

    const wasDragging = dragging.current;
    const deltaX = dragDelta.current;

    dragging.current = false;
    dragDelta.current = 0;
    setDragOffset(0);
    setIsDragging(false);

    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (!wasDragging) {
      return;
    }

    if (cancelled) {
      return;
    }

    if (Math.abs(deltaX) >= DRAG_THRESHOLD) {
      if (deltaX < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  }

  return (
    <div
      ref={regionRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={messages.carouselLabel}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onPointerDown={handleRegionPointerDown}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setIsHovered(true);
      }}
      onPointerLeave={() => setIsHovered(false)}
    >
      {/* Controls come first so they stay within reach on small screens, where
          the portrait and the full message stack into a taller card. */}
      <div className="reveal mb-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
        {heading}
        {total > 1 ? (
          <div className="flex shrink-0 items-center justify-between gap-6">
            <div
              role="group"
              aria-label={messages.paginationLabel}
              className="-ml-1.5 flex items-center"
            >
              {profiles.map((profile, index) => {
                const isActive = index === activeIndex;

                return (
                  <button
                    key={profile.id}
                    type="button"
                    aria-label={messages.goToSlide.replace(
                      "{index}",
                      String(index + 1),
                    )}
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => goTo(index, index > activeIndex ? 1 : -1)}
                    className="group flex h-8 cursor-pointer items-center px-1.5 focus-visible:outline-2 focus-visible:outline-gold"
                  >
                    <span
                      className={`h-0.5 w-8 transition-colors duration-300 ${
                        isActive ? "bg-gold" : "bg-border group-hover:bg-gold/50"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 gap-3">
              <button
                type="button"
                data-autoplay-toggle
                aria-label={
                  showsPlaying ? messages.pauseAutoplay : messages.playAutoplay
                }
                onClick={toggleAutoplay}
                className={`${arrowClassName} motion-reduce:hidden`}
              >
                {showsPlaying ? (
                  <Pause size={15} strokeWidth={1.7} aria-hidden="true" />
                ) : (
                  <Play size={15} strokeWidth={1.7} aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                aria-label={messages.previousSlide}
                onClick={goPrev}
                className={arrowClassName}
              >
                <ArrowLeft size={17} strokeWidth={1.7} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={messages.nextSlide}
                onClick={goNext}
                className={arrowClassName}
              >
                <ArrowRight size={17} strokeWidth={1.7} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <div
        className={`reveal relative cursor-grab select-none active:cursor-grabbing ${
          isDragging ? "cursor-grabbing" : ""
        }`}
        style={{ touchAction: "pan-y" }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => finishPointerDrag(event)}
        onPointerCancel={(event) => finishPointerDrag(event, true)}
      >
        <div
          ref={stageRef}
          className={`leadership-carousel__stage ${
            isDragging ? "is-dragging" : ""
          }`}
          style={
            {
              "--carousel-drag": `${dragOffset}px`,
            } as CSSProperties
          }
        >
          {profiles.map((profile, index) => {
            const designation = messages.roles[profile.role];
            const speech = messages.speeches[profile.role];
            const displayName = profile.name.trim() || designation;
            const phoneHref = profile.phone
              ? `tel:${profile.phone.replace(/[^\d+]/g, "")}`
              : null;
            const hasContact = Boolean(
              profile.email || profile.phone || profile.linkedin,
            );
            const isActive = index === activeIndex;
            const slideLabel = messages.slideLabel
              .replace("{index}", String(index + 1))
              .replace("{total}", String(total));

            return (
              <article
                key={profile.id}
                aria-roledescription="slide"
                aria-label={slideLabel}
                aria-hidden={!isActive}
                inert={!isActive}
                data-direction={direction === 1 ? "next" : "prev"}
                className={`leadership-carousel__slide ${
                  isActive ? "is-active" : ""
                } ${index === leavingIndex ? "is-leaving" : ""}`}
              >
                <div className="relative grid h-full overflow-hidden grid-rows-[auto_1fr] rounded-[3px] border border-border bg-background md:grid-cols-[minmax(0,0.68fr)_minmax(0,1.32fr)] md:grid-rows-1">
                  {/* Portrait */}
                  <div className="relative aspect-square w-full overflow-hidden bg-muted sm:aspect-[3/2] md:aspect-auto md:min-h-[25rem]">
                    {profile.image ? (
                      <Image
                        src={profile.image}
                        alt={fillTemplate(messages.portraitAlt, {
                          name: displayName,
                          designation,
                        })}
                        fill
                        sizes="(min-width: 1280px) 400px, (min-width: 768px) 34vw, 100vw"
                        draggable={false}
                        className="pointer-events-none object-cover object-top"
                      />
                    ) : (
                      <div className="portrait-placeholder flex h-full min-h-[12rem] flex-col items-center justify-center gap-3 bg-gradient-to-b from-muted to-warm-surface text-muted-foreground md:min-h-full">
                        <UserRound size={22} strokeWidth={1.4} aria-hidden="true" />
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                          {messages.photoPending}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex min-w-0 flex-col p-6 sm:p-8 lg:px-14 lg:py-9">
                    <div className="flex min-w-0 flex-col gap-5 md:my-auto">
                      <div className="min-w-0">
                        <h3
                          id={`leader-${profile.id}-name`}
                          className="break-words font-serif text-[clamp(1.6rem,2.8vw,2.4rem)] leading-tight tracking-[-0.02em] text-foreground"
                        >
                          {displayName}
                        </h3>
                        <p className="mt-1.5 text-[15px] font-medium leading-6 text-gold">
                          {designation}
                        </p>
                      </div>

                      {speech.length > 0 ? (
                        <blockquote className="min-w-0 max-w-[66ch] space-y-4 border-t border-gold/35 pt-5">
                          {speech.map((paragraph, paragraphIndex) => (
                            <p
                              key={paragraph}
                              className={
                                paragraphIndex === 0
                                  ? "font-serif text-[clamp(1.05rem,1.4vw,1.2rem)] leading-[1.7] text-foreground/90"
                                  : "text-[15px] leading-7 text-muted-foreground"
                              }
                            >
                              {paragraph}
                            </p>
                          ))}
                        </blockquote>
                      ) : (
                        <div className="flex min-w-0 items-center gap-4 rounded-[2px] border border-dashed border-border bg-muted/40 px-5 py-6">
                          <span
                            aria-hidden="true"
                            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground"
                          >
                            <UserRound size={15} strokeWidth={1.5} />
                          </span>
                          <p className="text-sm leading-6 text-muted-foreground">
                            {messages.profilePending}
                          </p>
                        </div>
                      )}

                      {/* Public contact — rendered only when it exists. */}
                      {hasContact ? (
                        <ul className="flex flex-wrap items-center gap-x-6 gap-y-1.5 border-t border-border pt-4 text-sm">
                          {profile.email ? (
                            <li>
                              <a
                                href={`mailto:${profile.email}`}
                                tabIndex={isActive ? undefined : -1}
                                className="inline-flex items-center gap-2 text-foreground underline-offset-4 transition-colors hover:text-primary-text hover:underline"
                              >
                                <Mail size={14} strokeWidth={1.7} aria-hidden="true" />
                                {profile.email}
                              </a>
                            </li>
                          ) : null}
                          {profile.phone && phoneHref ? (
                            <li>
                              <a
                                href={phoneHref}
                                tabIndex={isActive ? undefined : -1}
                                className="inline-flex items-center gap-2 text-foreground underline-offset-4 transition-colors hover:text-primary-text hover:underline"
                              >
                                <Phone size={14} strokeWidth={1.7} aria-hidden="true" />
                                {profile.phone}
                              </a>
                            </li>
                          ) : null}
                          {profile.linkedin ? (
                            <li>
                              <a
                                href={profile.linkedin}
                                target="_blank"
                                rel="noreferrer noopener"
                                tabIndex={isActive ? undefined : -1}
                                className="inline-flex items-center gap-2 text-foreground underline-offset-4 transition-colors hover:text-primary-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                              >
                                <ExternalLink size={14} strokeWidth={1.7} aria-hidden="true" />
                                {messages.linkedinLabel}
                              </a>
                            </li>
                          ) : null}
                        </ul>
                      ) : null}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <p className="sr-only" aria-live={isRunning ? "off" : "polite"} aria-atomic="true">
        {messages.slideLabel
          .replace("{index}", String(activeIndex + 1))
          .replace("{total}", String(total))}
        {": "}
        {activeDesignation}
      </p>
    </div>
  );
}
