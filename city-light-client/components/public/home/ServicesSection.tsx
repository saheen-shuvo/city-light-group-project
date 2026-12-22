import Link from "next/link";
import { ArrowUpRight, KeyRound, Search, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import SectionHeading from "@/components/public/shared/SectionHeading";
import {
  localizedPath,
  type Locale,
  type Messages,
} from "@/lib/i18n";

const serviceIcons: LucideIcon[] = [Search, KeyRound, Sparkles];

export default function ServicesSection({
  messages,
  locale,
}: {
  messages: Messages["home"]["services"];
  locale: Locale;
}) {
  return (
    <section
      id="services"
      className="scroll-mt-20 bg-secondary px-5 py-24 sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-12 md:mb-14">
          <SectionHeading
            eyebrow={messages.eyebrow}
            title={messages.title}
            description={messages.description}
          />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {messages.items.map(({ title, description }, index) => {
            const Icon = serviceIcons[index];
            const number = `0${index + 1}`;

            return (
            <article
              key={number}
              className="group relative flex min-h-[270px] flex-col rounded-[4px] border border-border bg-background p-7 transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[0_14px_36px_rgba(26,42,33,0.08)] sm:p-8"
            >
              <span className="absolute right-7 top-7 text-[10px] tracking-[0.16em] text-muted-foreground">
                {number}
              </span>
              <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary-text transition-colors group-hover:bg-primary group-hover:text-white">
                <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <h3 className="mt-8 font-serif text-[25px] text-foreground">
                {title}
              </h3>
              <p className="mt-3 max-w-[320px] text-sm leading-6 text-muted-foreground">
                {description}
              </p>
              <Link
                href={localizedPath(locale, "/contact")}
                aria-label={messages.learnMore.replace("{title}", title)}
                className="absolute bottom-7 right-7 flex size-9 items-center justify-center rounded-full border border-border text-primary-text transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
