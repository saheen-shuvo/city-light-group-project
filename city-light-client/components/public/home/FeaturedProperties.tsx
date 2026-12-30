"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PortfolioCard from "@/components/public/property/portfolio-card";
import SectionHeading from "@/components/public/shared/SectionHeading";
import { useFeaturedProperties } from "@/hooks/use-public-properties";
import { useLocale } from "@/lib/providers/locale-provider";
import type { PublicPropertiesResult } from "@/lib/types/property.types";

export default function FeaturedProperties({
  initialData,
}: {
  initialData?: PublicPropertiesResult;
}) {
  const { locale, messages } = useLocale();
  const { data, isPending, isError, error, refetch } = useFeaturedProperties(
    3,
    initialData,
  );

  return (
    <section
      id="properties"
      className="scroll-mt-24 bg-background px-5 py-24 sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto max-w-330">
        <div className="mb-12 flex flex-col justify-between gap-7 md:mb-14 md:flex-row md:items-end">
          <SectionHeading
            eyebrow={messages.home.featured.eyebrow}
            title={messages.home.featured.title}
            description={messages.home.featured.description}
          />
          <Link
            href={`/${locale}/properties`}
            className="group inline-flex shrink-0 items-center gap-3 border-b border-gold pb-2 text-xs font-semibold uppercase tracking-[0.15em] text-primary-text transition-colors hover:text-gold"
          >
            {messages.home.featured.viewAll}
            <ArrowRight
              size={15}
              className="transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {isPending &&
            Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="animate-pulse overflow-hidden rounded-lg bg-card"
              >
                <div className="aspect-[4/3] bg-muted" />
                <div className="space-y-3 p-5 sm:p-6">
                  <div className="h-3 w-1/3 rounded bg-muted" />
                  <div className="h-6 w-2/3 rounded bg-muted" />
                  <div className="h-3 w-1/2 rounded bg-muted" />
                </div>
              </div>
            ))}
          {isError && (
            <div
              role="alert"
              className="col-span-full rounded bg-card p-6 text-sm text-destructive"
            >
              <p>
                {messages.home.featured.loadError}{" "}
                {error instanceof Error
                  ? error.message
                  : messages.home.featured.tryAgain}
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-3 font-semibold underline"
              >
                {messages.home.featured.tryAgain}
              </button>
            </div>
          )}
          {!isPending && !isError && data?.properties.length === 0 && (
            <p className="col-span-full py-10 text-center text-sm text-muted-foreground">
              {messages.home.featured.empty}
            </p>
          )}
          {!isPending &&
            !isError &&
            data?.properties.map((property) => (
              <PortfolioCard
                key={property.id}
                property={property}
                imageSizes="(min-width: 1416px) 424px, (min-width: 1280px) 31vw, (min-width: 768px) 46vw, 100vw"
              />
            ))}
        </div>
      </div>
    </section>
  );
}
