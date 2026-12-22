import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import SectionHeading from "@/components/public/shared/SectionHeading";
import { localizedPath, type Locale, type Messages } from "@/lib/i18n";

export default function AboutSection({
  messages,
  locale,
}: {
  messages: Messages["home"]["about"];
  locale: Locale;
}) {
  return (
    <section
      id="about"
      className="scroll-mt-20 bg-card px-5 py-24 sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <div className="relative mx-auto w-full max-w-[570px]">
          <div className="relative aspect-[0.98] overflow-hidden rounded-[4px]">
            <Image
              src="/images/home-page-about-image.webp"
              alt={messages.title}
              fill
              sizes="(max-width: 1024px) 90vw, 48vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-5 right-4 rounded-[4px] bg-primary px-5 py-4 text-white shadow-lg sm:-right-7 sm:px-7 sm:py-5">
            <p className="font-serif text-[25px] leading-none">{messages.place}</p>
            <p className="mt-2 text-[9px] uppercase tracking-[0.2em] text-white/75">
              {messages.placeCaption}
            </p>
          </div>
        </div>
        <div className="pt-3 lg:pt-0">
          <SectionHeading
            eyebrow={messages.eyebrow}
            title={messages.title}
            description={messages.description}
          />
          <ul className="mt-7 space-y-3">
            {messages.commitments.map((commitment) => (
              <li
                key={commitment}
                className="flex items-start gap-3 text-sm text-muted-foreground"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-gold">
                  <Check size={12} strokeWidth={2.2} aria-hidden="true" />
                </span>
                {commitment}
              </li>
            ))}
          </ul>
          <Link
            href={localizedPath(locale, "/contact")}
            className="group mt-8 inline-flex items-center gap-3 rounded-full border border-gold/50 px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-gold transition-colors hover:border-gold hover:bg-gold hover:text-white dark:hover:text-gold-foreground"
          >
            {messages.cta}
            <ArrowRight
              size={14}
              className="transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
