import Image from "next/image";
import type { CSSProperties } from "react";
import { ExternalLink, Mail, Phone, UserRound } from "lucide-react";
import SectionHeading from "@/components/public/shared/SectionHeading";
import StackScrollDriver from "@/components/public/about/StackScrollDriver";
import { leadershipProfiles } from "@/config/people";
import type { Messages } from "@/lib/i18n";
import "./about-stack.css";
import "./about-reveal.css";
import "./portrait-placeholder.css";

type LeadershipMessages = Messages["aboutPage"]["leadership"];

function fillTemplate(template: string, values: Record<string, string>) {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, value),
    template,
  );
}

export default function LeadershipStack({
  messages,
}: {
  messages: LeadershipMessages;
}) {
  return (
    <section
      id="leadership"
      aria-labelledby="leadership-title"
      className="scroll-mt-24 overflow-x-clip bg-background px-5 pb-24 pt-20 sm:px-8 sm:pt-24 lg:px-12"
    >
      <div className="mx-auto max-w-[1180px]">
        <div className="reveal flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow={messages.eyebrow}
            title={messages.title}
            description={messages.description}
          />
          <p
            aria-hidden="true"
            className="flex shrink-0 items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground"
          >
            {messages.stackHint}
            <span className="h-px w-10 bg-border" />
          </p>
        </div>

        <div className="about-stack mt-12 flex flex-col gap-6 sm:mt-14">
          <StackScrollDriver />

          {leadershipProfiles.map((profile, index) => {
            const designation = messages.roles[profile.role];
            const speech = messages.speeches[profile.role];
            const displayName = profile.name.trim() || designation;
            const phoneHref = profile.phone
              ? `tel:${profile.phone.replace(/[^\d+]/g, "")}`
              : null;
            const hasContact = Boolean(
              profile.email || profile.phone || profile.linkedin,
            );

            return (
              <article
                key={profile.id}
                aria-labelledby={`leader-${profile.id}-name`}
                className="about-stack__card"
                style={{ "--stack-index": index } as CSSProperties}
              >
                <div className="relative grid overflow-hidden rounded-[3px] border border-border bg-card shadow-[0_26px_70px_-38px_rgba(13,31,24,0.55)] md:min-h-[42rem] md:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
                  {/* Depth shade, opacity driven linearly by the scroll driver */}
                  <div
                    aria-hidden="true"
                    className="about-stack__shade pointer-events-none absolute inset-0 z-10 bg-foreground"
                  />
                  {/* Portrait */}
                  <div className="relative aspect-[16/11] w-full overflow-hidden bg-muted md:aspect-auto md:h-full">
                    {profile.image ? (
                      <Image
                        src={profile.image}
                        alt={fillTemplate(messages.portraitAlt, {
                          name: displayName,
                          designation,
                        })}
                        fill
                        sizes="(max-width: 767px) 100vw, 42vw"
                        className="object-cover object-top"
                      />
                    ) : (
                      <div className="portrait-placeholder flex h-full min-h-[12rem] flex-col items-center justify-center gap-3 bg-gradient-to-b from-muted to-warm-surface text-muted-foreground md:min-h-full">
                        <UserRound size={22} strokeWidth={1.4} aria-hidden="true" />
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                          {messages.photoPending}
                        </span>
                      </div>
                    )}

                    <span
                      aria-hidden="true"
                      className="absolute left-4 top-4 rounded-full bg-brand-panel/90 px-3 py-1 font-serif text-[11px] tracking-[0.18em] text-gold-soft backdrop-blur-sm"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="flex min-w-0 flex-col justify-center gap-6 p-6 sm:p-9 lg:p-10">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
                        {designation}
                      </p>
                      <h3
                        id={`leader-${profile.id}-name`}
                        className="mt-3 font-serif text-[clamp(1.7rem,2.6vw,2.4rem)] leading-tight tracking-[-0.02em] text-foreground"
                      >
                        {displayName}
                      </h3>
                    </div>

                    {speech.length > 0 ? (
                      <blockquote
                        className={`min-w-0 ${
                          speech.length >= 4 ? "md:columns-2 md:gap-9" : ""
                        }`}
                      >
                        {speech.map((paragraph) => (
                          <p
                            key={paragraph}
                            className="mb-3.5 break-inside-avoid font-serif text-[14.5px] leading-[1.8] text-muted-foreground last:mb-0"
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
                      <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-5 text-sm">
                        {profile.email ? (
                          <li>
                            <a
                              href={`mailto:${profile.email}`}
                              className="inline-flex items-center gap-2 text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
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
                              className="inline-flex items-center gap-2 text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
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
                              className="inline-flex items-center gap-2 text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                            >
                              <ExternalLink size={14} strokeWidth={1.7} aria-hidden="true" />
                              {messages.linkedinLabel}
                            </a>
                          </li>
                        ) : null}
                      </ul>
                    ) : (
                      <p className="border-t border-border pt-5 text-xs text-muted-foreground">
                        {messages.contactOnRequest}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}

          {/*
            Release runway. Padding does not extend the sticky constraint
            rectangle in Chrome, so a real child is used: it keeps every card
            pinned until the stack is already leaving the viewport. Without it
            the last card unpins first and the earlier cards overtake it, which
            is what looked broken when scrolling back up.
          */}
          <div aria-hidden="true" className="hidden md:block md:h-[46vh]" />
        </div>
      </div>
    </section>
  );
}
