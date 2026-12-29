import {
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  Mail,
  MapPin,
  UsersRound,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import type { Locale, Messages } from "@/lib/i18n";
import { formatPropertyAmount, formatPropertyDate } from "@/lib/property-format";
import type { Vacancy } from "@/lib/types/vacancy.types";
import { cn } from "@/lib/utils";

function DetailList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground marker:text-gold">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function VacancyCard({
  vacancy,
  locale,
  messages,
  applyEmail,
}: {
  vacancy: Vacancy;
  locale: Locale;
  messages: Messages["careersPage"];
  applyEmail: string;
}) {
  const title = vacancy.title[locale];
  const subject = messages.emailSubject.replace("{title}", title);
  const facts = [
    { icon: MapPin, text: vacancy.location[locale] },
    { icon: BriefcaseBusiness, text: messages.jobTypes[vacancy.jobType] },
    {
      icon: UsersRound,
      text: `${messages.openings}: ${formatPropertyAmount(vacancy.openings, locale)}`,
    },
    {
      icon: CalendarDays,
      text: `${messages.deadline}: ${formatPropertyDate(vacancy.deadline, locale)}`,
    },
  ];

  return (
    <article className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-gold/50 sm:p-7">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
        {vacancy.department[locale]}
      </p>
      <h3 className="mt-2 font-serif text-2xl leading-tight text-foreground">
        {title}
      </h3>

      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm leading-6 text-muted-foreground">
        {facts.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-2">
            <Icon size={16} className="shrink-0 text-gold" aria-hidden="true" />
            {text}
          </li>
        ))}
      </ul>

      <details className="group mt-5 border-t border-border pt-4">
        <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-sm py-1 text-sm font-semibold text-primary-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">{messages.viewDetails}</span>
          <span className="hidden group-open:inline">
            {messages.hideDetails}
          </span>
          <span className="sr-only">: {title}</span>
          <ChevronDown
            size={16}
            className="transition-transform group-open:rotate-180 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </summary>

        <div className="mt-5 space-y-6">
          <div>
            <h4 className="text-sm font-semibold text-foreground">
              {messages.aboutJob}
            </h4>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              {vacancy.description[locale]}
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <DetailList
              title={messages.responsibilities}
              items={vacancy.responsibilities[locale]}
            />
            <DetailList
              title={messages.requirements}
              items={vacancy.requirements[locale]}
            />
          </div>
        </div>
      </details>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <a
          href={`mailto:${applyEmail}?subject=${encodeURIComponent(subject)}`}
          aria-label={`${messages.apply}: ${title}`}
          className={cn(
            buttonVariants(),
            "h-11 rounded-full px-5 font-semibold",
          )}
        >
          <Mail aria-hidden="true" />
          {messages.apply}
        </a>
        <p className="text-xs leading-5 text-muted-foreground">
          {messages.applyHint}
        </p>
      </div>
    </article>
  );
}
