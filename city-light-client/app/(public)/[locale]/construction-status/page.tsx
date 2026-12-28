import type { Metadata } from "next";
import { CalendarClock } from "lucide-react";
import ConstructionStatusCard from "@/components/public/construction-status/construction-status-card";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import { formatConstructionNumber } from "@/lib/construction-format";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";
import { getPublicConstructionStatusesForPage } from "@/lib/server-construction-status-service";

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
  const items = await getPublicConstructionStatusesForPage();
  const ongoingCount = items.filter(
    ({ constructionStatus }) => constructionStatus?.phase === "ONGOING",
  ).length;
  const completedCount = items.filter(
    ({ constructionStatus }) => constructionStatus?.phase === "COMPLETED",
  ).length;
  const overviewStats = [
    {
      label: text.summary.totalProjects,
      value: items.length,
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
      <main className="min-h-screen bg-background px-5 pb-24 pt-32 sm:px-8 sm:pb-28 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <section
            aria-labelledby="construction-status-title"
            className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end"
          >
            <div className="max-w-[720px]">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="h-px w-8 bg-gold" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
                  {text.eyebrow}
                </p>
              </div>
              <h1
                id="construction-status-title"
                className="mt-5 font-serif text-[clamp(2.5rem,5.2vw,4.25rem)] font-light leading-[1.04] tracking-[-0.03em] text-foreground"
              >
                {text.heading}
              </h1>
              <p className="mt-5 max-w-[58ch] text-base leading-8 text-muted-foreground">
                {text.subtitle}
              </p>
            </div>

            <dl className="grid grid-cols-3 overflow-hidden rounded-xl border border-border bg-card">
              {overviewStats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex min-h-[104px] flex-col justify-between border-r border-border px-4 py-5 last:border-r-0 sm:px-5"
                >
                  <dt className="flex items-start gap-2 text-[9px] font-semibold uppercase leading-4 tracking-[0.12em] text-muted-foreground sm:text-[10px]">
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
          </section>

          <section
            aria-labelledby="construction-projects-title"
            className="mt-16 border-t border-border pt-12 sm:mt-20"
          >
            <div className="max-w-[700px]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                {text.projectsEyebrow}
              </p>
              <h2
                id="construction-projects-title"
                className="mt-2.5 font-serif text-[clamp(2rem,3.4vw,2.75rem)] font-light leading-[1.1] tracking-[-0.025em] text-foreground"
              >
                {text.projectsHeading}
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {text.projectsSubtitle}
              </p>
            </div>

            {items.length === 0 ? (
              <div className="mt-8 rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
                <h3 className="font-serif text-2xl text-foreground">
                  {text.empty.heading}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted-foreground">
                  {text.empty.note}
                </p>
              </div>
            ) : (
              <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {items.map(({ property, constructionStatus }, index) => (
                  <ConstructionStatusCard
                    key={property.id}
                    property={property}
                    constructionStatus={constructionStatus}
                    locale={locale}
                    text={text}
                    priority={index === 0}
                  />
                ))}
              </div>
            )}
          </section>

          <div className="mt-10 flex items-start gap-3.5 rounded-xl border border-border bg-card px-5 py-4 text-sm leading-6 text-muted-foreground">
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
