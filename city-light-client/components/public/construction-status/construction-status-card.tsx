import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import type {
  ConstructionPhase,
  PublicConstructionStatus,
} from "@/lib/types/construction-status.types";
import type { Property } from "@/lib/types/property.types";
import type { Locale, Messages } from "@/lib/i18n";
import {
  fillConstructionTemplate,
  formatConstructionDate,
  formatConstructionNumber,
  formatConstructionPercent,
} from "@/lib/construction-format";
import {
  formatLocationLabel,
  getPropertyCoverImage,
  getPropertyLocation,
} from "@/lib/property-format";

interface ConstructionStatusCardProps {
  property: Property;
  constructionStatus: PublicConstructionStatus | null;
  locale: Locale;
  text: Messages["constructionStatusPage"];
  priority?: boolean;
}

const phaseMessageKey: Record<ConstructionPhase, "ongoing" | "completed"> = {
  ONGOING: "ongoing",
  COMPLETED: "completed",
};

export default function ConstructionStatusCard({
  property,
  constructionStatus,
  locale,
  text,
  priority = false,
}: ConstructionStatusCardProps) {
  const coverImage = getPropertyCoverImage(property);
  const structuredLocation = formatLocationLabel(property.location);
  const location =
    [property.address?.trim(), structuredLocation]
      .filter(Boolean)
      .join(", ") || getPropertyLocation(property);
  const isCompleted = constructionStatus?.phase === "COMPLETED";
  const phaseLabel = constructionStatus
    ? text.phases[phaseMessageKey[constructionStatus.phase]]
    : text.card.awaitingUpdate;
  const href = `/${locale}/construction-status/${encodeURIComponent(property.slug)}`;
  const updatedAt = constructionStatus?.updatedAt ?? property.updatedAt;
  const updatedLabel = fillConstructionTemplate(text.card.updated, {
    date: formatConstructionDate(updatedAt, locale),
  });

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors duration-300 hover:border-gold/60 focus-within:ring-2 focus-within:ring-gold/40">
      <Link
        href={href}
        aria-label={fillConstructionTemplate(text.card.viewDetailsFor, {
          title: property.title,
        })}
        className="absolute inset-0 z-10 rounded-xl focus-visible:outline-none"
      />

      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <PropertyImage
          src={coverImage}
          alt={property.title}
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          priority={priority}
          imageClassName="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
          fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
        />
        <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-foreground backdrop-blur">
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${
              constructionStatus
                ? isCompleted
                  ? "bg-emerald-500"
                  : "bg-gold"
                : "bg-muted-foreground/50"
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
          <span>{location}</span>
        </p>
        <h2 className="mt-2 font-serif text-[clamp(1.3rem,2vw,1.55rem)] leading-tight tracking-[-0.02em] text-foreground transition-colors group-hover:text-primary-text">
          {property.title}
        </h2>

        {constructionStatus ? (
          <div className="mt-5 flex-1">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {text.card.overallProgress}
              </span>
              <span className="font-serif text-2xl leading-none text-foreground">
                {formatConstructionPercent(
                  constructionStatus.progress,
                  locale,
                )}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`${property.title} — ${text.card.overallProgress}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={constructionStatus.progress}
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-primary-text"
                style={{ width: `${constructionStatus.progress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {fillConstructionTemplate(text.card.worksCompleted, {
                completed: formatConstructionNumber(
                  constructionStatus.completed,
                  locale,
                ),
                total: formatConstructionNumber(
                  constructionStatus.total,
                  locale,
                ),
              })}
            </p>
          </div>
        ) : (
          <div className="mt-5 flex-1 rounded-lg border border-dashed border-border bg-background/50 p-4">
            <p className="text-xs leading-5 text-muted-foreground">
              {text.card.noUpdateYet}
            </p>
          </div>
        )}

        <div className="mt-5 flex items-center justify-between gap-4 border-t border-border pt-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <CalendarDays
              size={13}
              aria-hidden="true"
              className="shrink-0 text-gold"
            />
            {updatedLabel}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-primary-text transition-colors group-hover:text-gold">
            {constructionStatus
              ? text.card.viewDetails
              : text.card.viewProject}
            <ArrowUpRight size={14} aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  );
}
