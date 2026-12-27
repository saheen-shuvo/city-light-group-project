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
  getConstructionStage,
  getConstructionSummary,
  type ConstructionProject,
  type ConstructionStageStatus,
} from "@/data/construction-status";
import {
  fillConstructionTemplate,
  formatConstructionDate,
  formatConstructionNumber,
  formatConstructionPercent,
  padConstructionStageNumber,
} from "@/lib/construction-format";
import type { Locale, Messages } from "@/lib/i18n";

interface ConstructionStatusDetailProps {
  project: ConstructionProject;
  locale: Locale;
  messages: Messages;
}

const stageStyles: Record<
  ConstructionStageStatus,
  { row: string; number: string; bar: string; status: string }
> = {
  completed: {
    row: "border-border/80 bg-card",
    number:
      "bg-emerald-600 text-white dark:bg-emerald-400 dark:text-emerald-950",
    bar: "bg-emerald-600 dark:bg-emerald-400",
    status: "text-emerald-700 dark:text-emerald-300",
  },
  "in-progress": {
    row: "border-gold/50 bg-card shadow-[0_14px_35px_-24px_rgba(125,99,56,0.65)]",
    number: "bg-gold text-white dark:bg-gold-soft dark:text-brand-panel",
    bar: "bg-gold",
    status: "text-gold",
  },
  pending: {
    row: "border-border/70 bg-card/65",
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

export default function ConstructionStatusDetail({
  project,
  locale,
  messages,
}: ConstructionStatusDetailProps) {
  const text = messages.constructionStatusPage;
  const detail = text.detail;
  const summary = getConstructionSummary(project);
  const isCompleted = project.phase === "completed";
  const phaseLabel = text.phases[project.phase];
  const percentLabel = formatConstructionPercent(summary.progress, locale);
  const completionLabel = formatConstructionDate(
    project.completionDate,
    locale,
  );
  const lastUpdatedLabel = fillConstructionTemplate(detail.lastUpdated, {
    date: formatConstructionDate(project.updatedAt, locale),
  });
  const overallWorksLabel = fillConstructionTemplate(
    detail.worksCompleted,
    {
      completed: formatConstructionNumber(summary.completed, locale),
      total: formatConstructionNumber(summary.total, locale),
    },
  );
  const statCards = [
    {
      key: "completed",
      label: detail.completedWorks,
      value: summary.completed,
      icon: CheckCircle2,
      iconClassName:
        "bg-emerald-600/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
    },
    {
      key: "in-progress",
      label: detail.inProgressWorks,
      value: summary.inProgress,
      icon: Clock,
      iconClassName: "bg-gold/10 text-gold",
    },
    {
      key: "pending",
      label: detail.notStartedWorks,
      value: summary.pending,
      icon: Circle,
      iconClassName: "bg-muted text-muted-foreground",
    },
  ];

  return (
    <main className="min-h-screen bg-background px-5 pb-24 pt-28 sm:px-8 sm:pt-32 lg:px-12">
      <div className="mx-auto max-w-[1320px]">
        <Link
          href={`/${locale}/construction-status`}
          className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-primary-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          {detail.breadcrumb}
        </Link>

        <section
          aria-labelledby="construction-project-title"
          className="relative mt-5 overflow-hidden rounded-[8px] bg-brand-panel text-white shadow-[0_30px_80px_-42px_rgba(13,31,24,0.55)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-28 -top-28 size-80 rounded-full border border-white/5"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-16 top-20 size-40 rounded-full border border-white/5"
          />

          <div className="relative grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <div className="flex flex-col justify-between p-7 sm:p-10 lg:p-12">
              <div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${
                      isCompleted
                        ? "border-emerald-300/25 bg-emerald-300/10 text-emerald-100"
                        : "border-gold-soft/30 bg-gold-soft/10 text-gold-soft"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 size={13} aria-hidden="true" />
                    ) : (
                      <Clock size={13} aria-hidden="true" />
                    )}
                    {phaseLabel}
                  </span>
                  <span className="text-[11px] text-white/60">
                    {lastUpdatedLabel}
                  </span>
                </div>

                <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.26em] text-gold-soft">
                  {text.eyebrow}
                </p>
                <h1
                  id="construction-project-title"
                  className="mt-3 max-w-[15ch] font-serif text-[clamp(2.4rem,5vw,4.3rem)] font-light leading-[1.03] tracking-[-0.035em] text-white"
                >
                  {project.title}
                </h1>
                <p className="mt-5 flex max-w-md items-start gap-2 text-sm leading-6 text-white/75">
                  <MapPin
                    size={16}
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-gold-soft"
                  />
                  <span>{project.location[locale]}</span>
                </p>

                <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-5 border-t border-white/10 pt-6">
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                      {isCompleted ? detail.completion : detail.targetHandover}
                    </dt>
                    <dd className="mt-1.5 flex items-center gap-2 text-sm font-medium text-white/90">
                      <CalendarDays
                        size={14}
                        aria-hidden="true"
                        className="text-gold-soft"
                      />
                      {completionLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                      {detail.floors}
                    </dt>
                    <dd className="mt-1.5 flex items-center gap-2 text-sm font-medium text-white/90">
                      <Layers
                        size={14}
                        aria-hidden="true"
                        className="text-gold-soft"
                      />
                      {formatConstructionNumber(project.floors, locale)}
                    </dd>
                  </div>
                  {project.units !== null ? (
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                        {detail.units}
                      </dt>
                      <dd className="mt-1.5 flex items-center gap-2 text-sm font-medium text-white/90">
                        <Building2
                          size={14}
                          aria-hidden="true"
                          className="text-gold-soft"
                        />
                        {formatConstructionNumber(project.units, locale)}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </div>

              <div className="mt-10">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">
                      {detail.overallProgress}
                    </p>
                    <p className="mt-2 font-serif text-4xl leading-none text-white">
                      {percentLabel}
                    </p>
                  </div>
                  <p className="max-w-[200px] pb-1 text-right text-xs leading-5 text-white/65">
                    {overallWorksLabel}
                  </p>
                </div>
                <div
                  role="progressbar"
                  aria-label={`${project.title} — ${detail.overallProgress}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={summary.progress}
                  className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"
                >
                  <div
                    className="h-full rounded-full bg-gold-soft"
                    style={{ width: `${summary.progress}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="relative min-h-[260px] sm:min-h-[340px] lg:min-h-[560px]">
              <PropertyImage
                src={project.image}
                alt={project.title}
                sizes="(max-width: 1024px) 100vw, 48vw"
                priority
                imageClassName="object-cover"
                fallbackClassName="absolute inset-0 bg-brand-panel text-white/50"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-panel/50 via-transparent to-transparent lg:bg-gradient-to-r lg:from-brand-panel/60 lg:via-transparent lg:to-transparent"
              />
            </div>
          </div>
        </section>

        <section
          aria-label={detail.stageHeading}
          className="mt-6 grid gap-4 sm:grid-cols-3"
        >
          {statCards.map(({ key, label, value, icon: Icon, iconClassName }) => (
            <div
              key={key}
              className="flex items-center gap-4 rounded-[6px] border border-border bg-card p-5 shadow-[0_10px_34px_rgba(26,42,33,0.04)]"
            >
              <span
                aria-hidden="true"
                className={`flex size-11 shrink-0 items-center justify-center rounded-full ${iconClassName}`}
              >
                <Icon size={19} />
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
                    / {formatConstructionNumber(summary.total, locale)}
                  </span>
                </p>
              </div>
            </div>
          ))}
        </section>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px]">
          <section aria-labelledby="work-stage-progress-title">
            <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-[640px]">
                <h2
                  id="work-stage-progress-title"
                  className="font-serif text-[clamp(1.9rem,3vw,2.6rem)] font-light leading-[1.08] tracking-[-0.03em] text-foreground"
                >
                  {detail.stageHeading}
                </h2>
                <p className="mt-2.5 text-sm leading-7 text-muted-foreground">
                  {detail.stageSubtitle}
                </p>
              </div>
              <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-[11px] font-medium text-muted-foreground">
                <ListChecks
                  size={14}
                  aria-hidden="true"
                  className="text-gold"
                />
                {formatConstructionNumber(summary.total, locale)}{" "}
                {detail.worksLabel}
              </span>
            </div>

            <ol className="mt-6 grid gap-3 md:grid-cols-2">
              {project.workItems.map((item) => {
                const stage = getConstructionStage(item.stageId);
                if (!stage) {
                  return null;
                }

                const styles = stageStyles[item.status];

                return (
                  <li
                    key={item.stageId}
                    className={`relative overflow-hidden rounded-[6px] border p-4 transition-colors sm:p-5 ${styles.row}`}
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        aria-hidden="true"
                        className={`flex size-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums ${styles.number}`}
                      >
                        {padConstructionStageNumber(item.stageId, locale)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <h3
                            className={`text-[13.5px] font-medium leading-5 sm:text-sm ${
                              item.status === "pending"
                                ? "text-muted-foreground"
                                : "text-foreground"
                            }`}
                          >
                            {stage.name[locale]}
                          </h3>
                          {item.status === "in-progress" ? (
                            <span className="shrink-0 text-[11px] font-semibold tabular-nums text-gold">
                              {formatConstructionPercent(item.progress, locale)}
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                            <div
                              className={`h-full rounded-full ${styles.bar}`}
                              style={{ width: `${item.progress}%` }}
                            />
                          </div>
                          <span
                            className={`shrink-0 text-right text-[10px] font-semibold uppercase tracking-[0.08em] ${styles.status}`}
                          >
                            {text.stages[item.status]}
                          </span>
                        </div>
                      </div>
                    </div>
                    {item.status === "in-progress" ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-gold via-gold-soft to-transparent"
                      />
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </section>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <section
              aria-labelledby="current-stage-title"
              className="overflow-hidden rounded-[6px] border border-border bg-card shadow-[0_14px_40px_-30px_rgba(13,31,24,0.5)]"
            >
              <div className="flex items-center gap-2 border-b border-border px-5 py-4">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-gold"
                />
                <h2
                  id="current-stage-title"
                  className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground"
                >
                  {detail.currentStage}
                </h2>
              </div>
              <div className="p-5">
                {summary.activeStage ? (
                  <>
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
                              summary.activeStage.stage.id,
                              locale,
                            ),
                          })}
                        </p>
                        <h3 className="mt-1 font-serif text-xl leading-snug text-foreground">
                          {summary.activeStage.stage.name[locale]}
                        </h3>
                      </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between text-[11px]">
                      <span className="font-medium text-gold">
                        {text.stages["in-progress"]}
                      </span>
                      <span className="font-semibold tabular-nums text-foreground">
                        {formatConstructionPercent(
                          summary.activeStage.progress,
                          locale,
                        )}
                      </span>
                    </div>
                    <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-gold"
                        style={{
                          width: `${summary.activeStage.progress}%`,
                        }}
                      />
                    </div>
                    {summary.nextStage ? (
                      <div className="mt-5 border-t border-border pt-4">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                          {detail.nextStage}
                        </p>
                        <p className="mt-1.5 text-sm leading-6 text-foreground">
                          {summary.nextStage.name[locale]}
                        </p>
                      </div>
                    ) : null}
                  </>
                ) : (
                  <>
                    <span
                      aria-hidden="true"
                      className="flex size-10 items-center justify-center rounded-full bg-emerald-600/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300"
                    >
                      <CheckCircle2 size={19} />
                    </span>
                    <h3 className="mt-4 font-serif text-xl leading-snug text-foreground">
                      {detail.projectCompleteTitle}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {fillConstructionTemplate(detail.projectCompleteNote, {
                        total: formatConstructionNumber(summary.total, locale),
                      })}
                    </p>
                  </>
                )}
              </div>
            </section>

            <section
              aria-labelledby="progress-guide-title"
              className="rounded-[6px] border border-border bg-card p-5"
            >
              <h2
                id="progress-guide-title"
                className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground"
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

            <section className="rounded-[6px] bg-brand-panel p-5 text-white">
              <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-soft">
                {detail.helpTitle}
              </h2>
              <p className="mt-3 text-sm leading-6 text-white/70">
                {detail.helpText}
              </p>
              <Link
                href={`/${locale}/contact`}
                className="mt-5 inline-flex items-center gap-2 rounded-[4px] bg-white px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-panel transition-colors hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-soft"
              >
                <Phone size={13} aria-hidden="true" />
                {detail.helpCta}
              </Link>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
