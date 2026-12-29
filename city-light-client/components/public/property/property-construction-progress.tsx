"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PropertySectionHeading } from "@/components/public/property/property-section-heading";
import {
  fillConstructionTemplate,
  formatConstructionDate,
  formatConstructionNumber,
  formatConstructionPercent,
} from "@/lib/construction-format";
import { useLocale } from "@/lib/providers/locale-provider";
import type { PublicConstructionStatusDetail } from "@/lib/types/construction-status.types";
import type { Property } from "@/lib/types/property.types";

export function PropertyConstructionProgress({
  property,
  status,
}: {
  property: Property;
  status: PublicConstructionStatusDetail | null;
}) {
  const { locale, messages } = useLocale();

  if (!status) {
    return null;
  }

  const text = messages.constructionStatusPage;
  const facts = [
    { label: text.detail.currentStage, value: status.activeStage?.name[locale] },
    { label: text.detail.nextStage, value: status.nextStage?.name[locale] },
  ].filter((fact) => fact.value);

  return (
    <section
      aria-labelledby="construction-progress-title"
      className="reveal border-t border-border pt-10"
    >
      <PropertySectionHeading
        id="construction-progress-title"
        eyebrow={messages.property.construction.eyebrow}
        title={text.heading}
        description={status.summary ?? undefined}
      />

      <div className="mt-6 rounded-[6px] border border-border bg-card p-6">
        <div className="flex items-end justify-between gap-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {text.detail.overallProgress}
          </p>
          <p className="font-serif text-3xl leading-none lining-nums text-foreground">
            {formatConstructionPercent(status.progress, locale)}
          </p>
        </div>
        <div
          role="progressbar"
          aria-label={`${property.title}: ${text.detail.overallProgress}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={status.progress}
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary-text"
            style={{ width: `${status.progress}%` }}
          />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          {fillConstructionTemplate(text.detail.worksCompleted, {
            completed: formatConstructionNumber(status.completed, locale),
            total: formatConstructionNumber(status.total, locale),
          })}
        </p>

        {facts.length > 0 ? (
          <dl className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-xs text-muted-foreground">{fact.label}</dt>
                <dd className="mt-1 text-sm font-medium text-foreground">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <span className="text-xs text-muted-foreground">
            {fillConstructionTemplate(text.detail.lastUpdated, {
              date: formatConstructionDate(status.updatedAt, locale),
            })}
          </span>
          <Link
            href={`/${locale}/construction-status/${encodeURIComponent(property.slug)}`}
            className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-text underline-offset-4 hover:underline"
          >
            {text.card.viewDetails}
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
