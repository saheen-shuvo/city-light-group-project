import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
  Globe,
  HardHat,
  MessageCircle,
} from "lucide-react";
import PortfolioCard from "@/components/public/property/portfolio-card";
import SectionHeading from "@/components/public/shared/SectionHeading";
import { buttonVariants } from "@/components/ui/button";
import { localizedPath, type Locale, type Messages } from "@/lib/i18n";
import { formatPropertyAmount } from "@/lib/property-format";
import type { Property } from "@/lib/types/property.types";
import { cn } from "@/lib/utils";
import { getWhatsAppUrl } from "@/lib/whatsapp";

type NrbText = Messages["nrbPage"];

const pillClassName = "h-12 rounded-full px-6 font-semibold";

// Same order as `nrbPage.highlights` in the message files.
const highlightIcons = [Building2, Globe, HardHat];

function WhatsAppLink({
  text,
  className,
}: {
  text: NrbText;
  className?: string;
}) {
  return (
    <a
      href={getWhatsAppUrl(text.whatsappMessage)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(buttonVariants(), pillClassName, className)}
    >
      <MessageCircle aria-hidden="true" />
      {text.whatsapp}
    </a>
  );
}

/** Card that overlaps the banner: the main actions and three facts. */
export function NrbIntro({ text, locale }: { text: NrbText; locale: Locale }) {
  return (
    <div className="relative z-10 mx-auto -mt-10 max-w-[1248px] px-5 sm:px-8 lg:px-12">
      <div className="rounded-xl border border-border bg-card p-6 shadow-[var(--property-card-shadow-hover)] sm:p-8">
        <ul className="grid gap-6 md:grid-cols-3 md:gap-8">
          {text.highlights.map(({ title, description }, index) => {
            const Icon = highlightIcons[index];

            return (
              <li key={title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-gold">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold leading-6 text-foreground">
                    {title}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {description}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mt-7 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:justify-center">
          <WhatsAppLink text={text} />
          <Link
            href={localizedPath(locale, "/properties")}
            className={cn(
              buttonVariants({ variant: "outline" }),
              pillClassName,
            )}
          >
            {text.browse}
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function NrbProjects({
  text,
  locale,
  properties,
}: {
  text: NrbText["projects"];
  locale: Locale;
  properties: Property[];
}) {
  return (
    <section
      aria-labelledby="nrb-projects-title"
      className="px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto max-w-[1152px]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id="nrb-projects-title"
            eyebrow={text.eyebrow}
            title={text.title}
            description={text.description}
            compact
          />
          <Link
            href={localizedPath(locale, "/properties")}
            className="group inline-flex w-fit shrink-0 items-center gap-2 border-b border-gold pb-2 text-sm font-semibold text-primary-text transition-colors hover:text-gold"
          >
            {text.viewAll}
            <ArrowRight
              size={15}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {properties.length > 0 ? (
          <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => (
              <li key={property.id}>
                <PortfolioCard property={property} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-10 rounded-xl border border-border bg-card p-6 text-sm leading-7 text-muted-foreground">
            {text.empty}
          </p>
        )}
      </div>
    </section>
  );
}

export function NrbSteps({
  text,
  locale,
}: {
  text: NrbText["steps"];
  locale: Locale;
}) {
  return (
    <section
      aria-labelledby="nrb-steps-title"
      className="bg-secondary px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto max-w-[1152px]">
        <SectionHeading
          id="nrb-steps-title"
          eyebrow={text.eyebrow}
          title={text.title}
          description={text.description}
          align="center"
          compact
        />
        <ol className="mt-12 grid gap-x-8 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-4">
          {text.items.map(({ title, description }, index) => (
            <li
              key={title}
              className="relative flex gap-5 pb-8 last:pb-0 sm:block sm:pb-0"
            >
              {/* Line to the next step: down on phones, across on desktop. */}
              {index < text.items.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-6 top-12 w-px bg-border sm:hidden lg:bottom-auto lg:left-12 lg:top-6 lg:block lg:h-px lg:w-[calc(100%-1rem)]"
                />
              ) : null}
              <span
                aria-hidden="true"
                className="relative flex size-12 shrink-0 items-center justify-center rounded-full border border-gold bg-card font-serif text-xl text-gold"
              >
                {formatPropertyAmount(index + 1, locale)}
              </span>
              <div className="sm:mt-5">
                <h3 className="font-serif text-xl leading-snug text-foreground">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function NrbChecklist({ text }: { text: NrbText["checklist"] }) {
  return (
    <section
      aria-labelledby="nrb-checklist-title"
      className="px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto grid max-w-[1152px] gap-10 lg:grid-cols-2 lg:gap-16">
        <SectionHeading
          id="nrb-checklist-title"
          eyebrow={text.eyebrow}
          title={text.title}
          description={text.description}
          compact
        />
        <div>
          <ul className="divide-y divide-border border-y border-border">
            {text.items.map((item) => (
              <li
                key={item}
                className="flex items-start gap-4 py-4 leading-7 text-foreground"
              >
                <Check
                  size={18}
                  aria-hidden="true"
                  className="mt-1 shrink-0 text-gold"
                />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm leading-7 text-muted-foreground">
            {text.note}
          </p>
        </div>
      </div>
    </section>
  );
}
