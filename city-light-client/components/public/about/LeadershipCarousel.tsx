"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import type { LeadershipProfile } from "@/lib/people";
import type { Messages } from "@/lib/i18n";
import "@/styles/about/about-carousel.css";
import "@/styles/about/portrait-placeholder.css";

type LeadershipMessages = Messages["aboutPage"]["leadership"];

interface LeadershipCarouselProps {
  profiles: LeadershipProfile[];
  messages: LeadershipMessages;
}

const DRAG_THRESHOLD = 60;

function fillTemplate(template: string, values: Record<string, string>) {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, value),
    template,
  );
}

const arrowClassName =
  "absolute top-1/2 z-30 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center text-gold drop-shadow-[0_1px_3px_rgba(0,0,0,0.35)] transition-colors duration-200 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:size-11";

export default function LeadershipCarousel({
  profiles,
  messages,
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
  const suppressClick = useRef(false);

  useEffect(() => {
    if (leavingIndex === null) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setLeavingIndex(null);
    }, 550);

    return () => window.clearTimeout(timeout);
  }, [leavingIndex]);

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

    setDirection(nextDirection);
    setLeavingIndex(activeIndex);
    setActiveIndex(nextIndex);
  }

  function goPrev() {
    goTo(activeIndex - 1, -1);
  }

  function goNext() {
    goTo(activeIndex + 1, 1);
  }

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

    suppressClick.current = true;
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 80);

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
      role="region"
      aria-roledescription="carousel"
      aria-label={messages.carouselLabel}
      onKeyDown={handleKeyDown}
    >
      <div
        className={`relative cursor-grab select-none active:cursor-grabbing ${
          isDragging ? "cursor-grabbing" : ""
        }`}
        style={{ touchAction: "pan-y" }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => finishPointerDrag(event)}
        onPointerCancel={(event) => finishPointerDrag(event, true)}
      >
        <div
          className={`leadership-carousel__stage ${
            isDragging ? "is-dragging" : ""
          } md:h-[80vh]`}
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
                <div className="relative grid h-full overflow-hidden rounded-[3px] border border-border bg-card shadow-[0_26px_70px_-38px_rgba(13,31,24,0.55)] md:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
                  {/* Portrait */}
                  <div className="relative aspect-[16/11] w-full overflow-hidden bg-muted md:aspect-auto md:min-h-[26rem]">
                    {profile.image ? (
                      <Image
                        src={profile.image}
                        alt={fillTemplate(messages.portraitAlt, {
                          name: displayName,
                          designation,
                        })}
                        fill
                        sizes="(max-width: 767px) 100vw, 42vw"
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

                    {/* Clicking the left/right half of the image navigates. */}
                    <div
                      aria-hidden="true"
                      onClick={(event) => {
                        event.stopPropagation();

                        if (suppressClick.current) {
                          return;
                        }

                        goPrev();
                      }}
                      className="absolute inset-y-0 left-0 z-10 w-1/2 cursor-w-resize"
                    />
                    <div
                      aria-hidden="true"
                      onClick={(event) => {
                        event.stopPropagation();

                        if (suppressClick.current) {
                          return;
                        }

                        goNext();
                      }}
                      className="absolute inset-y-0 right-0 z-10 w-1/2 cursor-e-resize"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex min-w-0 flex-col p-8 sm:p-10 lg:p-12">
                    <div className="my-auto flex min-w-0 flex-col gap-6">
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
                          {designation}
                        </p>
                        <h3
                          id={`leader-${profile.id}-name`}
                          className="mt-2.5 font-serif text-[clamp(1.5rem,2.1vw,2rem)] leading-tight tracking-[-0.02em] text-foreground"
                        >
                          {displayName}
                        </h3>
                      </div>

                      {speech.length > 0 ? (
                        <blockquote className="min-w-0 space-y-4">
                          {speech.map((paragraph, paragraphIndex) => {
                            const isAdvice =
                              speech.length > 1 &&
                              paragraphIndex === speech.length - 1;

                            return (
                              <p
                                key={paragraph}
                                className={
                                  isAdvice
                                    ? "border-l-2 border-gold/50 pl-3 font-serif text-xs italic leading-6 text-muted-foreground"
                                    : "font-serif text-[14px] leading-[1.8] text-muted-foreground"
                                }
                              >
                                {paragraph}
                              </p>
                            );
                          })}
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

        <button
          type="button"
          aria-label={messages.previousSlide}
          onClick={(event) => {
            event.stopPropagation();
            goPrev();
          }}
          className={`${arrowClassName} left-3 sm:left-4`}
        >
          <ChevronLeft size={20} strokeWidth={2} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={messages.nextSlide}
          onClick={(event) => {
            event.stopPropagation();
            goNext();
          }}
          className={`${arrowClassName} right-3 sm:right-4`}
        >
          <ChevronRight size={20} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {messages.slideLabel
          .replace("{index}", String(activeIndex + 1))
          .replace("{total}", String(total))}
        {": "}
        {activeDesignation}
      </p>

      <div
        role="group"
        aria-label={messages.paginationLabel}
        className="mt-6 flex items-center justify-center gap-2.5"
      >
        {profiles.map((profile, index) => {
          const isActive = index === activeIndex;

          return (
            <button
              key={profile.id}
              type="button"
              aria-label={messages.goToSlide.replace("{index}", String(index + 1))}
              aria-current={isActive ? "true" : undefined}
              onClick={() => goTo(index, index > activeIndex ? 1 : -1)}
              className={`h-2 cursor-pointer rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${
                isActive ? "w-7 bg-gold" : "w-2 bg-border hover:bg-gold/50"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
