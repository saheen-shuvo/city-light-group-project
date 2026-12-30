import Image from "next/image";
import SectionHeading from "@/components/public/shared/SectionHeading";
import type { Messages } from "@/lib/i18n";
import "@/styles/about/about-reveal.css";
import "@/styles/about/about-motion.css";

export default function CompanyIntroduction({
  messages,
}: {
  messages: Messages["aboutPage"];
}) {
  const [lead, , , closing] = messages.overview;

  return (
    <section
      aria-labelledby="about-title"
      className="bg-background px-5 py-14 sm:px-8 sm:py-16 lg:px-12"
    >
      <div className="mx-auto grid max-w-[1180px] items-center gap-10 md:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        {/* The padding leaves room for the second photograph to overlap. */}
        <div className="relative mx-auto w-full max-w-[430px] pb-10 pr-12 lg:pb-12 lg:pr-16">
          <div className="image-reveal relative aspect-[4/5] overflow-hidden rounded-[3px] bg-muted">
            <Image
              src="/images/construction-status/shopno-bilash.webp"
              alt={messages.heroImageAlt}
              fill
              sizes="(min-width: 768px) 370px, 85vw"
              className="object-cover object-[56%_center]"
            />
          </div>
          <div className="image-reveal absolute bottom-0 right-0 aspect-square w-[46%] overflow-hidden rounded-[3px] border-[6px] border-background bg-muted sm:border-8">
            <Image
              src="/images/construction-status/pallabi.webp"
              alt={messages.intro.secondaryImageAlt}
              fill
              sizes="200px"
              className="object-cover"
            />
          </div>
        </div>

        <div className="reveal min-w-0">
          <SectionHeading
            id="about-title"
            eyebrow={messages.eyebrow}
            title={messages.intro.title}
            compact
          />
          <p className="mt-6 max-w-[60ch] font-serif text-[clamp(1.08rem,1.5vw,1.25rem)] leading-[1.7] text-foreground/90">
            {lead}
          </p>
          <p className="mt-4 max-w-[64ch] text-[15px] leading-7 text-muted-foreground">
            {closing}
          </p>
        </div>
      </div>
    </section>
  );
}
