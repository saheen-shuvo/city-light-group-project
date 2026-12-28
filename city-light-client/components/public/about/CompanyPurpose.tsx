import Image from "next/image";
import SectionHeading from "@/components/public/shared/SectionHeading";
import type { Messages } from "@/lib/i18n";
import "@/styles/about/about-reveal.css";
import "@/styles/about/about-motion.css";

const labelClassName =
  "text-[11px] font-semibold uppercase tracking-[0.22em] text-gold";

export default function CompanyPurpose({
  messages,
}: {
  messages: Messages["aboutPage"];
}) {
  const { purpose, highlights, overview } = messages;

  return (
    <section
      aria-labelledby="purpose-title"
      className="bg-background px-5 py-14 sm:px-8 sm:py-16 lg:px-12"
    >
      <div className="mx-auto max-w-[1180px]">
        <div className="reveal">
          <SectionHeading
            id="purpose-title"
            eyebrow={purpose.eyebrow}
            title={purpose.title}
            compact
          />
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2 lg:gap-14">
          <div className="image-reveal relative aspect-[16/10] overflow-hidden rounded-[3px] bg-muted md:aspect-auto">
            <Image
              src="/images/construction-status/shagufta.webp"
              alt={purpose.imageAlt}
              fill
              sizes="(min-width: 1280px) 562px, (min-width: 768px) 50vw, 100vw"
              className="object-cover object-[58%_center]"
            />
          </div>

          <div className="reveal flex min-w-0 flex-col justify-center">
            <figure>
              <figcaption className={labelClassName}>
                {highlights.mottoLabel}
              </figcaption>
              <blockquote className="mt-2 text-balance font-serif text-[clamp(1.8rem,3vw,2.6rem)] leading-[1.12] tracking-[-0.03em] text-foreground">
                “{highlights.motto}”
              </blockquote>
            </figure>

            <div className="mt-6 border-t border-gold/35 pt-5">
              <h3 className={labelClassName}>{highlights.visionLabel}</h3>
              <p className="mt-2 font-serif text-[clamp(1.25rem,1.8vw,1.55rem)] leading-snug text-foreground">
                {highlights.visionValue}
              </p>
            </div>

            <div className="mt-5 border-t border-gold/35 pt-5">
              <h3 className={labelClassName}>{purpose.missionLabel}</h3>
              <p className="mt-2 max-w-[60ch] text-[15px] leading-7 text-muted-foreground">
                {overview[1]}
              </p>
            </div>
          </div>
        </div>

        <div className="reveal mt-8">
          <h3 className={labelClassName}>{purpose.valuesLabel}</h3>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 border-t border-gold/35 md:gap-x-10 lg:grid-cols-4">
            {purpose.values.map(({ title, description }) => (
              <div key={title} className="min-w-0 pt-5">
                <dt className="break-words font-serif text-[clamp(1.15rem,2vw,1.4rem)] leading-snug text-foreground">
                  {title}
                </dt>
                <dd className="mt-1 max-w-[34ch] text-sm leading-6 text-muted-foreground">
                  {description}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
