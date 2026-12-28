import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Layers,
  ListChecks,
  MapPin,
  Phone,
} from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import {
  fillConstructionTemplate,
  formatConstructionDate,
  formatConstructionNumber,
  formatConstructionPercent,
  padConstructionStageNumber,
} from "@/lib/construction-format";
import type {
  ConstructionPhase,
  ConstructionStageStatus,
  PublicConstructionStatusDetail,
} from "@/lib/types/construction-status.types";
import type { Property } from "@/lib/types/property.types";
import type { Locale, Messages } from "@/lib/i18n";
import {
  formatLocationLabel,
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
  { row: string; number: string; bar: string; status: string }
> = {
  completed: {
    row: "border-border bg-card",
    number:
      "bg-emerald-600 text-white dark:bg-emerald-400 dark:text-emerald-950",
    bar: "bg-emerald-600 dark:bg-emerald-400",
    status: "text-emerald-700 dark:text-emerald-300",
  },
  "in-progress": {
    row: "border-gold/60 bg-card",
    number: "bg-gold text-white dark:bg-gold-soft dark:text-brand-panel",
    bar: "bg-gold",
    status: "text-gold",
  },
  pending: {
    row: "border-border bg-card/60",
    number: "border border-border bg-muted text-muted-foreground",
    bar: "bg-transparent",
    status: "text-muted-foreground",
  },
};

const legendItems: {
  key: ConstructionStageStatus;
  dotClassName: string;
}[] = [
  { key: "completed", dotClassName: "bg-emerald-500" },
  { key: "in-progress", dotClassName: "bg-gold" },
  { key: "pending", dotClassName: "border border-border bg-muted" },
];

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
  const structuredLocation = formatLocationLabel(property.location);
  const location =
    [property.address?.trim(), structuredLocation]
      .filter(Boolean)
      .join(", ") || getPropertyLocation(property);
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
  const summaryRows = constructionStatus
    ? [
        {
          key: "completed",
          label: detail.completedWorks,
          value: constructionStatus.completed,
          icon: CheckCircle2,
          iconClassName:
            "bg-emerald-600/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
        },
        {
          key: "in-progress",
          label: detail.inProgressWorks,
          value: constructionStatus.inProgress,
          icon: Clock,
          iconClassName: "bg-gold/10 text-gold",
        },
        {
          key: "pending",
          label: detail.notStartedWorks,
          value: constructionStatus.pending,
          icon: Circle,
          iconClassName: "bg-muted text-muted-foreground",
        },
      ]
    : [];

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
          className="mt-5 overflow-hidden rounded-2xl border border-border bg-card"
        >
          <div className="grid gap-0 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div className="flex flex-col justify-between p-6 sm:p-9 lg:p-10">
              <div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                      constructionStatus
                        ? isCompleted
                          ? "border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300"
                          : "border-gold/40 bg-gold/10 text-gold"
                        : "border-border bg-muted text-muted-foreground"
                    }`}
                  >
                    {constructionStatus ? (
                      isCompleted ? (
                        <CheckCircle2 size={13} aria-hidden="true" />
                      ) : (
                        <Clock size={13} aria-hidden="true" />
                      )
                    ) : null}
                    {phaseLabel}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {lastUpdatedLabel}
                  </span>
                </div>

                <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
                  {text.eyebrow}
                </p>
                <h1
                  id="construction-project-title"
                  className="mt-2.5 font-serif text-[clamp(2.2rem,4.5vw,3.8rem)] font-light leading-[1.05] tracking-[-0.03em] text-foreground"
                >
                  {property.title}
                </h1>
                <p className="mt-4 flex max-w-lg items-start gap-2 text-sm leading-6 text-muted-foreground">
                  <MapPin
                    size={16}
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-gold"
                  />
                  <span>{location}</span>
                </p>

                {constructionStatus?.summary ? (
                  <div className="mt-7 border-l-2 border-gold/60 pl-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      {detail.noteTitle}
                    </p>
                    <p className="mt-1.5 text-sm leading-7 text-foreground/80">
                      {constructionStatus.summary}
                    </p>
                  </div>
                ) : null}
              </div>

              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-border pt-6 sm:grid-cols-3">
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    {isCompleted ? detail.completion : detail.targetHandover}
                  </dt>
                  <dd className="mt-1.5 flex items-center gap-2 text-sm font-medium text-foreground">
                    <CalendarDays
                      size={14}
                      aria-hidden="true"
                      className="text-gold"
                    />
                    {completionDate ?? "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    {detail.floors}
                  </dt>
                  <dd className="mt-1.5 flex items-center gap-2 text-sm font-medium text-foreground">
                    <Layers
                      size={14}
                      aria-hidden="true"
                      className="text-gold"
                    />
                    {formatOptionalNumber(property.totalFloors, locale)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    {detail.units}
                  </dt>
                  <dd className="mt-1.5 flex items-center gap-2 text-sm font-medium text-foreground">
                    <Building2
                      size={14}
                      aria-hidden="true"
                      className="text-gold"
                    />
                    {formatOptionalNumber(property.totalUnits, locale)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="relative min-h-[260px] border-t border-border lg:min-h-[520px] lg:border-l lg:border-t-0">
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
            <div className="border-t border-border p-6 sm:p-8 lg:px-10">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {detail.overallProgress}
                  </p>
                  <p className="mt-2 font-serif text-4xl leading-none text-foreground sm:text-5xl">
                    {formatConstructionPercent(
                      constructionStatus.progress,
                      locale,
                    )}
                  </p>
                </div>
                <p className="text-xs leading-6 text-muted-foreground">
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
              </div>
              <div
                role="progressbar"
                aria-label={`${property.title} — ${detail.overallProgress}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={constructionStatus.progress}
                className="mt-4 h-2 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,var(--primary-text),var(--gold))]"
                  style={{ width: `${constructionStatus.progress}%` }}
                />
              </div>
            </div>
          ) : null}
        </section>

        {!constructionStatus ? (
          <section className="mt-6 rounded-2xl border border-dashed border-border bg-card p-8 text-center sm:p-12">
            <span
              aria-hidden="true"
              className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground"
            >
              <Clock size={21} />
            </span>
            <h2 className="mt-5 font-serif text-2xl text-foreground sm:text-3xl">
              {detail.statusUnavailableTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
              {detail.statusUnavailableNote}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={`/${locale}/properties/${encodeURIComponent(property.slug)}`}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-primary-hover"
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
          <>
            <section
              aria-label={detail.overallProgress}
              className="mt-6 grid gap-4 sm:grid-cols-3"
            >
              {summaryRows.map(({ key, label, value, icon: Icon, iconClassName }) => (
                <div
                  key={key}
                  className="flex items-center gap-4 rounded-xl border border-border bg-card p-5"
                >
                  <span
                    aria-hidden="true"
                    className={`flex size-10 shrink-0 items-center justify-center rounded-full ${iconClassName}`}
                  >
                    <Icon size={18} />
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold uppercase leading-4 tracking-[0.14em] text-muted-foreground">
                      {label}
                    </p>
                    <p className="mt-1.5 flex items-baseline gap-1.5">
                      <span className="font-serif text-3xl leading-none text-foreground">
                        {formatConstructionNumber(value, locale)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        / {formatConstructionNumber(constructionStatus.total, locale)}
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </section>

            <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
              <section aria-labelledby="work-stage-progress-title">
                <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
                  <div className="max-w-[620px]">
                    <h2
                      id="work-stage-progress-title"
                      className="font-serif text-[clamp(1.8rem,3vw,2.4rem)] font-light leading-[1.1] tracking-[-0.025em] text-foreground"
                    >
                      {detail.stageHeading}
                    </h2>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      {detail.stageSubtitle}
                    </p>
                  </div>
                  <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-[11px] font-medium text-muted-foreground">
                    <ListChecks
                      size={14}
                      aria-hidden="true"
                      className="text-gold"
                    />
                    {formatConstructionNumber(constructionStatus.total, locale)}{" "}
                    {detail.worksLabel}
                  </span>
                </div>

                <ol className="mt-6 grid gap-3 md:grid-cols-2">
                  {constructionStatus.stages.map((stage) => {
                    const styles = stageStyles[stage.status];

                    return (
                      <li
                        key={stage.stageId}
                        className={`rounded-xl border p-4 sm:p-5 ${styles.row}`}
                      >
                        <div className="flex items-start gap-3.5">
                          <span
                            aria-hidden="true"
                            className={`flex size-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums ${styles.number}`}
                          >
                            {padConstructionStageNumber(stage.stageId, locale)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-3">
                              <h3
                                className={`text-sm font-medium leading-5 ${
                                  stage.status === "pending"
                                    ? "text-muted-foreground"
                                    : "text-foreground"
                                }`}
                              >
                                {stage.name[locale]}
                              </h3>
                              {stage.status === "in-progress" ? (
                                <span className="shrink-0 text-[11px] font-semibold tabular-nums text-gold">
                                  {formatConstructionPercent(
                                    stage.progress,
                                    locale,
                                  )}
                                </span>
                              ) : null}
                            </div>
                            <div className="mt-3 flex items-center gap-3">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                                <div
                                  className={`h-full rounded-full ${styles.bar}`}
                                  style={{ width: `${stage.progress}%` }}
                                />
                              </div>
                              <span
                                className={`shrink-0 text-right text-[10px] font-semibold uppercase tracking-[0.08em] ${styles.status}`}
                              >
                                {text.stages[stage.status]}
                              </span>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>

              <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
                <section
                  aria-labelledby="current-stage-title"
                  className="rounded-xl border border-border bg-card p-5"
                >
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-gold"
                    />
                    <h2
                      id="current-stage-title"
                      className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground"
                    >
                      {detail.currentStage}
                    </h2>
                  </div>

                  {constructionStatus.activeStage ? (
                    <div className="mt-4">
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gold/10 text-gold"
                        >
                          <Clock size={16} />
                        </span>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                            {fillConstructionTemplate(detail.workNumber, {
                              number: padConstructionStageNumber(
                                constructionStatus.activeStage.stageId,
                                locale,
                              ),
                            })}
                          </p>
                          <h3 className="mt-1 font-serif text-xl leading-snug text-foreground">
                            {
                              constructionStatus.activeStage.name[
                                locale
                              ]
                            }
                          </h3>
                        </div>
                      </div>
                      <div className="mt-5 flex items-center justify-between text-[11px]">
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
                      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-gold"
                          style={{
                            width: `${constructionStatus.activeStage.progress}%`,
                          }}
                        />
                      </div>
                      {constructionStatus.nextStage ? (
                        <div className="mt-5 border-t border-border pt-4">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                            {detail.nextStage}
                          </p>
                          <p className="mt-1.5 text-sm leading-6 text-foreground">
                            {constructionStatus.nextStage.name[locale]}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <div className="mt-4">
                      <span
                        aria-hidden="true"
                        className="flex size-10 items-center justify-center rounded-full bg-emerald-600/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300"
                      >
                        <CheckCircle2 size={19} />
                      </span>
                      <h3 className="mt-4 font-serif text-xl leading-snug text-foreground">
                        {constructionStatus.stages.every(
                          (stage) => stage.status === "completed",
                        )
                          ? detail.projectCompleteTitle
                          : detail.notStartedWorks}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {constructionStatus.stages.every(
                          (stage) => stage.status === "completed",
                        )
                          ? fillConstructionTemplate(
                              detail.projectCompleteNote,
                              {
                                total: formatConstructionNumber(
                                  constructionStatus.total,
                                  locale,
                                ),
                              },
                            )
                          : detail.notStartedNote}
                      </p>
                    </div>
                  )}
                </section>

                <section
                  aria-labelledby="progress-guide-title"
                  className="rounded-xl border border-border bg-card p-5"
                >
                  <h2
                    id="progress-guide-title"
                    className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground"
                  >
                    {detail.legendTitle}
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {legendItems.map(({ key, dotClassName }) => (
                      <li key={key} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className={`mt-1.5 size-2 shrink-0 rounded-full ${dotClassName}`}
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

                <section className="rounded-xl bg-brand-panel p-5 text-white">
                  <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-soft">
                    {detail.helpTitle}
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-white/75">
                    {detail.helpText}
                  </p>
                  <Link
                    href={`/${locale}/contact`}
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-panel transition-colors hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-soft"
                  >
                    <Phone size={13} aria-hidden="true" />
                    {detail.helpCta}
                  </Link>
                </section>
              </aside>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
