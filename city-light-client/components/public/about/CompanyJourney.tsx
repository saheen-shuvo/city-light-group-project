import type { CSSProperties } from "react";
import SectionHeading from "@/components/public/shared/SectionHeading";
import type { Locale, Messages } from "@/lib/i18n";
import "@/styles/about/about-reveal.css";
import "@/styles/about/about-motion.css";

const FOUNDED_YEAR = 2004;

export default function CompanyJourney({
  messages,
  locale,
}: {
  messages: Messages["aboutPage"];
  locale: Locale;
}) {
  const { journey, highlights, overview } = messages;
  const years = new Date().getFullYear() - FOUNDED_YEAR;

  return (
    <section
      aria-labelledby="journey-title"
      className="overflow-x-clip bg-card px-5 py-12 text-foreground sm:px-8 sm:py-14 lg:px-12"
    >
      <div className="mx-auto max-w-[1180px]">
        <div className="reveal flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-12">
          <SectionHeading
            id="journey-title"
            eyebrow={journey.eyebrow}
            title={journey.title}
            compact
          />
          <p className="flex shrink-0 items-center gap-4">
            <span className="relative font-serif text-[clamp(3.5rem,6vw,5rem)] leading-none! tracking-[-0.04em] text-gold">
              {/* Invisible but read aloud; reserves the final width so the
                  counter cannot shift the label beside it. */}
              <span className="opacity-0">
                {years.toLocaleString(locale === "bn" ? "bn-BD" : "en-US")}
              </span>
              <span
                aria-hidden="true"
                className="about-count absolute inset-0"
                style={{ "--about-count": years } as CSSProperties}
              />
            </span>
            <span className="max-w-[8.5rem] text-sm leading-5 text-muted-foreground">
              {journey.yearsLabel}
            </span>
          </p>
        </div>

        <h3 className="sr-only">{highlights.title}</h3>
        <dl className="reveal mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-border py-6 lg:grid-cols-4 lg:gap-x-10">
          {highlights.items.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="text-sm leading-6 text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 text-[15px] leading-6">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 grid gap-7 lg:grid-cols-2 lg:items-center lg:gap-14">
          <div className="reveal min-w-0">
            <h3 className="font-serif text-[clamp(1.35rem,2vw,1.6rem)] leading-tight">
              {journey.processTitle}
            </h3>
            <p className="mt-2 max-w-[64ch] text-sm leading-6 text-muted-foreground">
              {overview[2]}
            </p>
          </div>

          <ol className="grid grid-cols-2 gap-y-5 sm:grid-cols-4">
            {journey.stages.map((stage, index) => (
              <li
                key={stage}
                style={{ "--stage": index } as CSSProperties}
                className="timeline-stage relative min-w-0 border-t border-gold/35 pr-4 pt-4"
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-1 left-0 size-[7px] rounded-full bg-gold"
                />
                <span className="block font-serif text-base leading-snug">
                  {stage}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
