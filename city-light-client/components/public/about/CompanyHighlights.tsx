import SectionHeading from "@/components/public/shared/SectionHeading";
import type { Messages } from "@/lib/i18n";
import "@/styles/about/about-reveal.css";

type HighlightsMessages = Messages["aboutPage"]["highlights"];

export default function CompanyHighlights({
  messages,
}: {
  messages: HighlightsMessages;
}) {
  return (
    <section
      aria-labelledby="highlights-title"
      className="scroll-mt-24 bg-warm-surface px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-20">
        <div className="reveal">
          <SectionHeading
            eyebrow={messages.eyebrow}
            title={messages.title}
            align="left"
          />

          <figure className="mt-10 border-t border-gold/40 pt-6">
            <figcaption className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
              {messages.mottoLabel}
            </figcaption>
            <blockquote className="mt-3 font-serif text-[clamp(1.55rem,2.6vw,2.15rem)] font-light leading-snug tracking-[-0.02em] text-foreground">
              “{messages.motto}”
            </blockquote>
          </figure>

          <div className="mt-8 border-t border-border pt-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              {messages.visionLabel}
            </p>
            <p className="mt-2 font-serif text-lg leading-7 text-foreground">
              {messages.visionValue}
            </p>
          </div>
        </div>

        <dl className="reveal reveal-late grid min-w-0 content-start gap-x-10 sm:grid-cols-2">
          {messages.items.map(({ label, value }) => (
            <div
              key={label}
              className="flex min-w-0 flex-col gap-2 border-t border-border py-6"
            >
              <dt className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                {label}
              </dt>
              <dd className="text-sm leading-6 text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
