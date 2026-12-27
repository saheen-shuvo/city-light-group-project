import type { Metadata } from "next";
import { CalendarClock } from "lucide-react";
import ConstructionStatusCard from "@/components/public/construction-status/construction-status-card";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import {
  constructionProjects,
  getConstructionSummary,
} from "@/data/construction-status";
import { formatConstructionNumber } from "@/lib/construction-format";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";

type ConstructionStatusPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: ConstructionStatusPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);

  return localizedMetadata({
    locale,
    pathname: "/construction-status",
    title: `${messages.metadata.constructionStatusTitle} | City Light Group`,
    description: messages.metadata.constructionStatusDescription,
  });
}

export default async function ConstructionStatusPage({
  params,
}: ConstructionStatusPageProps) {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);
  const text = messages.constructionStatusPage;
  const projectSummaries = constructionProjects.map((project) => ({
    project,
    summary: getConstructionSummary(project),
  }));
  const ongoingCount = projectSummaries.filter(
    ({ project }) => project.phase === "ongoing",
  ).length;
  const completedCount = projectSummaries.filter(
    ({ project }) => project.phase === "completed",
  ).length;
  const overviewStats = [
    {
      label: text.summary.totalProjects,
      value: projectSummaries.length,
      dotClassName: "bg-primary-text",
    },
    {
      label: text.summary.ongoing,
      value: ongoingCount,
      dotClassName: "bg-gold",
    },
    {
      label: text.summary.completed,
      value: completedCount,
      dotClassName: "bg-emerald-500",
    },
  ];

  return (
    <>
      <Navbar />
      <main className="min-h-screen overflow-hidden bg-background px-5 pb-24 pt-32 sm:px-8 sm:pb-28 lg:px-12">
        <div className="mx-auto max-w-[1320px]">
          <section
            aria-labelledby="construction-status-title"
            className="relative"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-16 hidden size-72 rounded-full border border-gold/15 lg:block"
            />
            <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end">
              <div className="max-w-[780px]">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="h-px w-8 bg-gold" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
                    {text.eyebrow}
                  </p>
                </div>
                <h1
                  id="construction-status-title"
                  className="mt-5 font-serif text-[clamp(2.6rem,5.5vw,4.6rem)] font-light leading-[1.02] tracking-[-0.035em] text-foreground"
                >
                  {text.heading}
                </h1>
                <p className="mt-5 max-w-[58ch] font-serif text-[clamp(1.05rem,1.6vw,1.25rem)] leading-[1.75] text-foreground/75">
                  {text.subtitle}
                </p>
              </div>

              <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-[8px] border border-border bg-border shadow-[0_20px_55px_-40px_rgba(13,31,24,0.5)]">
                {overviewStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex min-h-[112px] flex-col justify-between bg-card px-4 py-5 sm:px-5 sm:py-6"
                  >
                    <dt className="flex items-start gap-2 text-[9px] font-semibold uppercase leading-4 tracking-[0.14em] text-muted-foreground sm:text-[10px]">
                      <span
                        aria-hidden="true"
                        className={`mt-1 size-1.5 shrink-0 rounded-full ${stat.dotClassName}`}
                      />
                      {stat.label}
                    </dt>
                    <dd className="mt-3 font-serif text-3xl leading-none text-foreground sm:text-4xl">
                      {formatConstructionNumber(stat.value, locale)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section
            aria-labelledby="construction-projects-title"
            className="mt-16 border-t border-border pt-12 sm:mt-20"
          >
            <div className="max-w-[720px]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                {text.projectsEyebrow}
              </p>
              <h2
                id="construction-projects-title"
                className="mt-2.5 font-serif text-[clamp(2rem,3.5vw,2.9rem)] font-light leading-[1.08] tracking-[-0.03em] text-foreground"
              >
                {text.projectsHeading}
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {text.projectsSubtitle}
              </p>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {projectSummaries.map(({ project, summary }, index) => (
                <ConstructionStatusCard
                  key={project.slug}
                  project={project}
                  summary={summary}
                  locale={locale}
                  text={text}
                  priority={index === 0}
                />
              ))}
            </div>
          </section>

          <div className="mt-10 flex items-start gap-3.5 rounded-[8px] border border-border bg-card px-5 py-4 text-sm leading-6 text-muted-foreground shadow-[0_10px_34px_rgba(26,42,33,0.035)]">
            <CalendarClock
              size={18}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-gold"
            />
            <p>{text.notice}</p>
          </div>
        </div>
      </main>
      <Footer
        locale={locale}
        messages={messages.footer}
        homeLabel={messages.navigation.homeLabel}
      />
      <FloatingContactButtons />
    </>
  );
}
