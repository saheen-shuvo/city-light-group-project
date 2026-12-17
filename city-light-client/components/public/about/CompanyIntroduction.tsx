import Image from "next/image";
import type { Messages } from "@/lib/i18n";
import "@/styles/about/about-reveal.css";

type IntroductionMessages = Messages["aboutPage"];

export default function CompanyIntroduction({
  messages,
}: {
  messages: IntroductionMessages;
}) {
  const [lead, ...body] = messages.overview;

  return (
    <section
      aria-labelledby="about-title"
      className="relative overflow-hidden bg-background px-5 pb-20 pt-32 sm:px-8 sm:pb-24 sm:pt-40 lg:px-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-gold/[0.06] blur-3xl"
      />

      <div className="relative mx-auto max-w-[1180px]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">
            {messages.eyebrow}
          </p>
          <p className="rounded-full border border-gold/35 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">
            {messages.established}
          </p>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-[1.32fr_0.68fr] lg:items-start lg:gap-16">
          <div className="reveal min-w-0">
            <h1
              id="about-title"
              className="max-w-[24ch] font-serif text-[clamp(2.3rem,4.9vw,4rem)] font-light leading-[1.06] tracking-[-0.03em] text-foreground"
            >
              {messages.title}
            </h1>

            <p className="mt-8 max-w-[64ch] font-serif text-[clamp(1.02rem,1.5vw,1.18rem)] leading-[1.85] text-foreground/85">
              {lead}
            </p>

            <div className="mt-6 space-y-5">
              {body.map((paragraph) => (
                <p
                  key={paragraph}
                  className="max-w-[64ch] text-sm leading-7 text-muted-foreground sm:text-[15px] sm:leading-8"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[380px] lg:mx-0">
            <div
              aria-hidden="true"
              className="absolute -bottom-4 -left-4 hidden h-full w-full rounded-[3px] border border-gold/25 sm:block"
            />
            <div className="reveal reveal-late relative aspect-[4/5] overflow-hidden rounded-[3px] bg-muted">
              <Image
                src="/images/about/residence.jpg"
                alt={messages.heroImageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 34vw"
                className="object-cover"
              />
            </div>
            <p className="mt-4 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              City Light Properties Ltd.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
