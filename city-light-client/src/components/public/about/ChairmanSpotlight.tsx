import Image from "next/image";
import { Quote, UserRound } from "lucide-react";
import { chairmanProfile } from "@/config/people";
import type { Messages } from "@/lib/i18n";
import "./about-reveal.css";
import "./portrait-placeholder.css";

type ChairmanMessages = Messages["aboutPage"]["chairman"];

/**
 * Emphasises the meaningful phrases of the speech (e.g. "Desires into Reality",
 * "Affordable Home Solution") without altering the supplied wording.
 */
function withHighlights(text: string, phrases: string[]) {
  const present = phrases.filter((phrase) => phrase && text.includes(phrase));
  if (present.length === 0) return text;

  const pattern = present
    .sort((a, b) => b.length - a.length)
    .map((phrase) => phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");

  return text.split(new RegExp(`(${pattern})`, "g")).map((part, index) =>
    present.includes(part) ? (
      <mark
        key={index}
        className="bg-transparent font-medium text-foreground underline decoration-gold/70 decoration-1 underline-offset-4"
      >
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export default function ChairmanSpotlight({
  messages,
}: {
  messages: ChairmanMessages;
}) {
  const displayName = chairmanProfile.name.trim() || messages.namePlaceholder;
  const salutation = messages.speech.slice(0, messages.salutationCount);
  const body = messages.speech.slice(messages.salutationCount);

  return (
    <section
      aria-labelledby="chairman-name"
      className="scroll-mt-24 bg-card px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto max-w-[1180px]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">
          {messages.eyebrow}
        </p>

        <div className="mt-10 grid gap-12 lg:grid-cols-[0.86fr_1.14fr] lg:gap-16">
          {/* Portrait */}
          <div className="relative mx-auto w-full max-w-[430px] lg:sticky lg:top-28 lg:mx-0">
            <div
              aria-hidden="true"
              className="absolute -bottom-4 -right-4 hidden h-full w-full rounded-[3px] border border-gold/25 sm:block"
            />
            <div className="reveal reveal-late relative aspect-[4/5] overflow-hidden rounded-[3px] bg-muted">
              {chairmanProfile.image ? (
                <Image
                  src={chairmanProfile.image}
                  alt={messages.portraitAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 40vw"
                  className="object-cover object-top"
                />
              ) : (
                <div className="portrait-placeholder flex h-full flex-col items-center justify-center gap-3 bg-muted text-muted-foreground">
                  <UserRound size={26} strokeWidth={1.4} aria-hidden="true" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                    {messages.namePlaceholder}
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-foreground/25 to-transparent"
              />
              <p className="absolute bottom-5 left-5 rounded-full bg-brand-panel/85 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.28em] text-white backdrop-blur-sm">
                {messages.roleLabel}
              </p>
            </div>
          </div>

          {/* Speech */}
          <div className="reveal relative min-w-0">
            <Quote
              aria-hidden="true"
              size={40}
              strokeWidth={1}
              className="text-gold/40"
            />

            <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
              {messages.roleLabel}
            </p>
            <h2
              id="chairman-name"
              className="mt-3 font-serif text-[clamp(2rem,3.4vw,2.9rem)] font-light leading-tight tracking-[-0.02em] text-foreground"
            >
              {displayName}
            </h2>

            <span
              aria-hidden="true"
              className="mt-7 block h-px w-14 bg-gold/50"
            />

            <blockquote className="mt-7">
              <div className="space-y-2">
                {salutation.map((line) => (
                  <p
                    key={line}
                    className="font-serif text-[clamp(1rem,1.4vw,1.12rem)] italic leading-[1.8] text-foreground/80"
                  >
                    {line}
                  </p>
                ))}
              </div>

              <div className="mt-6 space-y-5">
                {body.map((paragraph, index) => (
                  <p
                    key={paragraph}
                    className={`max-w-[62ch] font-serif leading-[1.85] ${
                      index === body.length - 1
                        ? "text-[clamp(1rem,1.45vw,1.14rem)] text-foreground"
                        : "text-[15px] text-muted-foreground sm:text-base"
                    }`}
                  >
                    {withHighlights(paragraph, messages.highlights)}
                  </p>
                ))}
              </div>

              {chairmanProfile.signatureImage ? (
                <footer className="mt-10 border-t border-border pt-7">
                  <Image
                    src={chairmanProfile.signatureImage}
                    alt={`${displayName} — ${messages.signatureCaption}`}
                    width={220}
                    height={72}
                    className="h-16 w-auto"
                  />
                  <p className="mt-3 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                    {messages.signatureCaption}
                  </p>
                </footer>
              ) : null}
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
