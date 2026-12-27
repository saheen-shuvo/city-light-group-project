import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import type {
  ConstructionProject,
  ConstructionSummary,
} from "@/data/construction-status";
import type { Locale, Messages } from "@/lib/i18n";
import {
  fillConstructionTemplate,
  formatConstructionDate,
  formatConstructionNumber,
  formatConstructionPercent,
} from "@/lib/construction-format";

interface ConstructionStatusCardProps {
  project: ConstructionProject;
  summary: ConstructionSummary;
  locale: Locale;
  text: Messages["constructionStatusPage"];
  priority?: boolean;
}

export default function ConstructionStatusCard({
  project,
  summary,
  locale,
  text,
  priority = false,
}: ConstructionStatusCardProps) {
  const isCompleted = project.phase === "completed";
  const phaseLabel = text.phases[project.phase];
  const percentLabel = formatConstructionPercent(summary.progress, locale);
  const worksCompletedLabel = fillConstructionTemplate(
    text.card.worksCompleted,
    {
      completed: formatConstructionNumber(summary.completed, locale),
      total: formatConstructionNumber(summary.total, locale),
    },
  );
  const updatedLabel = fillConstructionTemplate(text.card.updated, {
    date: formatConstructionDate(project.updatedAt, locale),
  });

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[8px] border border-border/80 bg-card shadow-[0_10px_34px_rgba(26,42,33,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-gold/35 hover:shadow-[0_24px_55px_-24px_rgba(26,42,33,0.28)] focus-within:ring-2 focus-within:ring-gold/40 motion-reduce:transform-none motion-reduce:transition-none">
      <Link
        href={`/${locale}/construction-status/${encodeURIComponent(project.slug)}`}
        aria-label={fillConstructionTemplate(text.card.viewDetailsFor, {
          title: project.title,
        })}
        className="absolute inset-0 z-10 rounded-[8px] focus-visible:outline-none"
      />

      <div className="relative aspect-[1.55] overflow-hidden bg-muted">
        <PropertyImage
          src={project.image}
          alt={project.title}
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          priority={priority}
          imageClassName="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045] motion-reduce:transform-none"
          fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-brand-panel/35 to-transparent"
        />
        <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-background/95 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-primary-text shadow-sm backdrop-blur">
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${
              isCompleted ? "bg-emerald-500" : "bg-gold"
            }`}
          />
          {phaseLabel}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
          <MapPin
            size={14}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-gold"
          />
          <span>{project.location[locale]}</span>
        </p>
        <h2 className="mt-2.5 font-serif text-[clamp(1.4rem,2vw,1.65rem)] leading-[1.15] tracking-[-0.02em] text-foreground transition-colors group-hover:text-primary-text">
          {project.title}
        </h2>

        <div className="mt-6 flex-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {text.card.overallProgress}
            </span>
            <span className="font-serif text-2xl leading-none text-foreground">
              {percentLabel}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label={`${project.title} — ${text.card.overallProgress}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={summary.progress}
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,var(--primary-text),var(--gold))]"
              style={{ width: `${summary.progress}%` }}
            />
          </div>
          <p className="mt-2.5 text-[11px] text-muted-foreground">
            {worksCompletedLabel}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-4 border-t border-border pt-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <CalendarDays
              size={13}
              aria-hidden="true"
              className="shrink-0 text-gold/80"
            />
            {updatedLabel}
          </span>
          <span className="inline-flex shrink-0 items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-text transition-colors group-hover:text-gold">
            {text.card.viewDetails}
            <ArrowUpRight
              size={14}
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
            />
          </span>
        </div>
      </div>
    </article>
  );
}
