import Link from "next/link";
import { ArrowLeft, Phone } from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import {
  fillConstructionTemplate,
  formatConstructionDate,
  formatConstructionNumber,
  formatConstructionPercent,
} from "@/lib/construction-format";
import type {
  ConstructionPhase,
  ConstructionStageStatus,
  PublicConstructionStatusDetail,
} from "@/lib/types/construction-status.types";
import type { Property } from "@/lib/types/property.types";
import type { Locale, Messages } from "@/lib/i18n";
import {
  getPropertyCoverImage,
  getPropertyLocation,
} from "@/lib/property-format";

interface ConstructionStatusDetailProps {
  property: Property;
  constructionStatus: PublicConstructionStatusDetail | null;
  locale: Locale;
  messages: Messages;
}

const phaseMessageKey: Record<ConstructionPhase, "ongoing" | "completed"> = {
  ONGOING: "ongoing",
  COMPLETED: "completed",
};

const stageStyles: Record<
  ConstructionStageStatus,
  { dot: string; bar: string; status: string }
> = {
  completed: { dot: "bg-success", bar: "bg-success", status: "text-success" },
  "in-progress": { dot: "bg-gold", bar: "bg-gold", status: "text-gold" },
  pending: {
    dot: "bg-muted-foreground/40",
    bar: "bg-transparent",
    status: "text-muted-foreground",
  },
};

const legendKeys: ConstructionStageStatus[] = [
  "completed",
  "in-progress",
  "pending",
];

const cardClassName =
  "rounded-[6px] bg-card shadow-(--property-card-shadow)";
const labelClassName =
  "text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground";

function formatOptionalNumber(
  value: number | null | undefined,
  locale: Locale,
) {
  return typeof value === "number" && Number.isFinite(value)
    ? formatConstructionNumber(value, locale)
    : "—";
}

export default function ConstructionStatusDetail({
  property,
  constructionStatus,
  locale,
  messages,
}: ConstructionStatusDetailProps) {
  const text = messages.constructionStatusPage;
  const detail = text.detail;
  const location = getPropertyLocation(property);
  const coverImage = getPropertyCoverImage(property);
  const isCompleted = constructionStatus?.phase === "COMPLETED";
  const phaseLabel = constructionStatus
    ? text.phases[phaseMessageKey[constructionStatus.phase]]
    : text.card.awaitingUpdate;
  const completionDate = property.completionDate
    ? formatConstructionDate(property.completionDate, locale)
    : null;
  const lastUpdatedLabel = constructionStatus
    ? fillConstructionTemplate(detail.lastUpdated, {
        date: formatConstructionDate(constructionStatus.updatedAt, locale),
      })
    : fillConstructionTemplate(detail.lastUpdated, {
        date: formatConstructionDate(property.updatedAt, locale),
      });
  const summaryRows: {
    key: ConstructionStageStatus;
    label: string;
    value: number;
  }[] = constructionStatus
    ? [
        {
          key: "completed",
          label: detail.completedWorks,
          value: constructionStatus.completed,
        },
        {
          key: "in-progress",
          label: detail.inProgressWorks,
          value: constructionStatus.inProgress,
        },
        {
          key: "pending",
          label: detail.notStartedWorks,
          value: constructionStatus.pending,
        },
      ]
    : [];
  const allStagesCompleted =
    constructionStatus?.stages.every((stage) => stage.status === "completed") ??
    false;

  return (
    <main className="min-h-screen bg-background px-5 pb-24 pt-28 sm:px-8 sm:pt-32 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <Link
          href={`/${locale}/construction-status`}
          className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-primary-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          {detail.breadcrumb}
        </Link>

        <section
          aria-labelledby="construction-project-title"
          className={`mt-5 overflow-hidden ${cardClassName}`}
        >
          <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
                  {text.eyebrow}
                </p>
                <h1
                  id="construction-project-title"
                  className="mt-3 font-serif text-[clamp(2rem,3.6vw,3rem)] font-light leading-[1.08] tracking-[-0.03em] text-foreground"
                >
                  {property.title}
                </h1>
                {location ? (
                  <p className="mt-3 flex items-center gap-2 text-sm leading-6 text-muted-foreground">
                    <span
                      aria-hidden="true"
                      className="size-1.5 shrink-0 rounded-full bg-gold"
                    />
                    {location}
                  </p>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span
                    className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                      constructionStatus
                        ? isCompleted
                          ? "border-success/30 text-success"
                          : "border-gold/40 text-gold"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    {phaseLabel}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {lastUpdatedLabel}
                  </span>
                </div>

                {constructionStatus?.summary ? (
                  <div className="mt-6 border-l border-gold pl-4">
                    <p className={labelClassName}>{detail.noteTitle}</p>
                    <p className="mt-1.5 text-sm leading-7 text-foreground">
                      {constructionStatus.summary}
                    </p>
                  </div>
                ) : null}
              </div>

              <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-5 sm:grid-cols-3">
                {[
                  {
                    label: isCompleted
                      ? detail.completion
                      : detail.targetHandover,
                    value: completionDate ?? "—",
                  },
                  {
                    label: detail.floors,
                    value: formatOptionalNumber(property.totalFloors, locale),
                  },
                  {
                    label: detail.units,
                    value: formatOptionalNumber(property.totalUnits, locale),
                  },
                ].map((fact) => (
                  <div key={fact.label}>
                    <dt className={labelClassName}>{fact.label}</dt>
                    <dd className="mt-1.5 text-sm font-medium text-foreground">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative order-first aspect-[1.42] bg-muted lg:order-none lg:aspect-auto lg:min-h-[400px]">
              <PropertyImage
                src={coverImage}
                alt={property.title}
                sizes="(max-width: 1024px) 100vw, 46vw"
                priority
                imageClassName="object-cover"
                fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
              />
            </div>
          </div>

          {constructionStatus ? (
            <div className="border-t border-border p-6 sm:px-8">
              <div className="flex items-end justify-between gap-4">
                <p className={labelClassName}>{detail.overallProgress}</p>
                <p className="font-serif text-3xl leading-none lining-nums text-foreground">
                  {formatConstructionPercent(
                    constructionStatus.progress,
                    locale,
                  )}
                </p>
              </div>
              <div
                role="progressbar"
                aria-label={`${property.title} — ${detail.overallProgress}`}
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

              <div className="mt-4 flex flex-col justify-between gap-3 text-xs text-muted-foreground md:flex-row md:items-center">
                <p>
                  {fillConstructionTemplate(detail.worksCompleted, {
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
                <dl className="flex flex-wrap gap-x-5 gap-y-2">
                  {summaryRows.map(({ key, label, value }) => (
                    <div key={key} className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`size-1.5 rounded-full ${stageStyles[key].dot}`}
                      />
                      <dt>{label}</dt>
                      <dd className="font-semibold tabular-nums text-foreground">
                        {formatConstructionNumber(value, locale)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          ) : null}
        </section>

        {!constructionStatus ? (
          <section className="mt-6 rounded-[6px] border border-dashed border-border bg-card p-8 text-center sm:p-12">
            <h2 className="font-serif text-2xl text-foreground sm:text-3xl">
              {detail.statusUnavailableTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
              {detail.statusUnavailableNote}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={`/${locale}/properties/${encodeURIComponent(property.slug)}`}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-xs font-semibold uppercase tracking-[0.12em] text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                {text.card.viewProject}
              </Link>
              <Link
                href={`/${locale}/contact`}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-5 text-xs font-semibold uppercase tracking-[0.12em] text-primary-text transition-colors hover:bg-muted"
              >
                <Phone size={13} aria-hidden="true" />
                {detail.helpCta}
              </Link>
            </div>
          </section>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
            <section aria-labelledby="work-stage-progress-title">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
                <div className="max-w-[620px]">
                  <h2
                    id="work-stage-progress-title"
                    className="font-serif text-[clamp(1.7rem,2.6vw,2.2rem)] font-light leading-[1.1] tracking-[-0.025em] text-foreground"
                  >
                    {detail.stageHeading}
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {detail.stageSubtitle}
                  </p>
                </div>
                <p className={`shrink-0 ${labelClassName}`}>
                  {formatConstructionNumber(constructionStatus.total, locale)}{" "}
                  {detail.worksLabel}
                </p>
              </div>

              <ol className="mt-6 grid gap-4 md:grid-cols-2">
                {constructionStatus.stages.map((stage) => {
                  const styles = stageStyles[stage.status];

                  return (
                    <li
                      key={stage.stageId}
                      className={`flex flex-col p-5 transition-[box-shadow,translate] duration-300 hover:-translate-y-0.5 hover:shadow-(--property-card-shadow-hover) motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${cardClassName}`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="text-sm font-medium leading-5 text-foreground">
                          {stage.name[locale]}
                        </h3>
                        <span className="shrink-0 text-sm font-semibold leading-5 tabular-nums text-foreground">
                          {formatConstructionPercent(stage.progress, locale)}
                        </span>
                      </div>
                      <div className="mt-auto pt-4">
                        <div
                          aria-hidden="true"
                          className="h-1 overflow-hidden rounded-full bg-muted"
                        >
                          <div
                            className={`h-full rounded-full ${styles.bar}`}
                            style={{ width: `${stage.progress}%` }}
                          />
                        </div>
                        <p
                          className={`mt-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${styles.status}`}
                        >
                          {text.stages[stage.status]}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            <aside className="grid gap-4 sm:grid-cols-2 lg:sticky lg:top-24 lg:grid-cols-1 lg:self-start">
              <section
                aria-labelledby="current-stage-title"
                className={`p-5 ${cardClassName}`}
              >
                <h2 id="current-stage-title" className={labelClassName}>
                  {detail.currentStage}
                </h2>

                {constructionStatus.activeStage ? (
                  <>
                    <h3 className="mt-3 font-serif text-xl leading-snug text-foreground">
                      {constructionStatus.activeStage.name[locale]}
                    </h3>
                    <div className="mt-4 flex items-center justify-between text-[11px]">
                      <span className="font-medium text-gold">
                        {text.stages["in-progress"]}
                      </span>
                      <span className="font-semibold tabular-nums text-foreground">
                        {formatConstructionPercent(
                          constructionStatus.activeStage.progress,
                          locale,
                        )}
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      className="mt-2 h-1 overflow-hidden rounded-full bg-muted"
                    >
                      <div
                        className="h-full rounded-full bg-gold"
                        style={{
                          width: `${constructionStatus.activeStage.progress}%`,
                        }}
                      />
                    </div>
                    {constructionStatus.nextStage ? (
                      <div className="mt-5 border-t border-border pt-4">
                        <p className={labelClassName}>{detail.nextStage}</p>
                        <p className="mt-1.5 text-sm leading-6 text-foreground">
                          {constructionStatus.nextStage.name[locale]}
                        </p>
                      </div>
                    ) : null}
                  </>
                ) : (
                  <>
                    <h3 className="mt-3 font-serif text-xl leading-snug text-foreground">
                      {allStagesCompleted
                        ? detail.projectCompleteTitle
                        : detail.notStartedWorks}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {allStagesCompleted
                        ? fillConstructionTemplate(detail.projectCompleteNote, {
                            total: formatConstructionNumber(
                              constructionStatus.total,
                              locale,
                            ),
                          })
                        : detail.notStartedNote}
                    </p>
                  </>
                )}
              </section>

              <section
                aria-labelledby="progress-guide-title"
                className={`p-5 ${cardClassName}`}
              >
                <h2 id="progress-guide-title" className={labelClassName}>
                  {detail.legendTitle}
                </h2>
                <ul className="mt-4 space-y-3">
                  {legendKeys.map((key) => (
                    <li key={key} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 size-1.5 shrink-0 rounded-full ${stageStyles[key].dot}`}
                      />
                      <div>
                        <p className="text-xs font-medium text-foreground">
                          {text.stages[key]}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-5 text-muted-foreground">
                          {detail.legend[key]}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-[6px] bg-brand-panel p-5 text-primary-foreground sm:col-span-2 lg:col-span-1">
                <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-soft">
                  {detail.helpTitle}
                </h2>
                <p className="mt-3 text-sm leading-6 text-primary-foreground/75">
                  {detail.helpText}
                </p>
                <Link
                  href={`/${locale}/contact`}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary-foreground px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-panel transition-colors hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-soft"
                >
                  <Phone size={13} aria-hidden="true" />
                  {detail.helpCta}
                </Link>
              </section>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
