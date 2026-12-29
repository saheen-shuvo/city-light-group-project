import { BriefcaseBusiness } from "lucide-react";
import { VacancyCard } from "@/components/public/careers/vacancy-card";
import type { Locale, Messages } from "@/lib/i18n";
import type { Vacancy } from "@/lib/types/vacancy.types";

export function VacancyList({
  vacancies,
  locale,
  messages,
  applyEmail,
}: {
  vacancies: Vacancy[];
  locale: Locale;
  messages: Messages["careersPage"];
  applyEmail: string;
}) {
  if (vacancies.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card px-6 py-14 text-center">
        <BriefcaseBusiness
          size={28}
          className="mx-auto text-gold"
          aria-hidden="true"
        />
        <h2 className="mt-4 font-serif text-2xl text-foreground">
          {messages.emptyTitle}
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted-foreground">
          {messages.emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <section aria-labelledby="open-positions-title">
      <h2
        id="open-positions-title"
        className="font-serif text-3xl leading-tight text-foreground"
      >
        {messages.listTitle}
      </h2>
      <ul className="mt-6 space-y-5">
        {vacancies.map((vacancy) => (
          <li key={vacancy.id}>
            <VacancyCard
              vacancy={vacancy}
              locale={locale}
              messages={messages}
              applyEmail={applyEmail}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
