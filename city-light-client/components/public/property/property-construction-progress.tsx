"use client";

import { PropertySectionHeading } from "@/components/public/property/property-section-heading";
import {
  fillConstructionTemplate,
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
  const currentStage = status.activeStage?.name[locale];

  return (
    <section
      aria-labelledby="construction-progress-title"
      className="reveal"
    >
      <PropertySectionHeading
        id="construction-progress-title"
        title={text.heading}
      />

      <div className="mt-6 flex items-center gap-5">
        <div
          role="progressbar"
          aria-label={`${property.title}: ${text.detail.overallProgress}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={status.progress}
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-border"
        >
          <div
            className="h-full rounded-full bg-gold"
            style={{ width: `${status.progress}%` }}
          />
        </div>
        <p className="font-serif text-3xl leading-none lining-nums text-foreground">
          {formatConstructionPercent(status.progress, locale)}
        </p>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {currentStage
          ? `${text.detail.currentStage}: ${currentStage}`
          : fillConstructionTemplate(text.detail.worksCompleted, {
              completed: formatConstructionNumber(status.completed, locale),
              total: formatConstructionNumber(status.total, locale),
            })}
      </p>
    </section>
  );
}
