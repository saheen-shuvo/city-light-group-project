"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Building2 } from "lucide-react";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import { NewsletterSection } from "@/components/public/property/newsletter-section";
import { PropertyAtAGlance } from "@/components/public/property/property-at-a-glance";
import { PropertyConstructionProgress } from "@/components/public/property/property-construction-progress";
import { PropertyDetailsSkeleton } from "@/components/public/property/property-details-skeleton";
import { PropertyGallery } from "@/components/public/property/property-gallery";
import { PropertyInquiryForm } from "@/components/public/property/property-inquiry-form";
import {
  PropertyFloorPlans,
  PropertyLocation,
  PropertyVideo,
} from "@/components/public/property/property-media-sections";
import {
  PropertyAmenities,
  PropertySpecifications,
} from "@/components/public/property/property-specifications";
import { PropertySummary } from "@/components/public/property/property-summary";
import ScrollReveal from "@/components/public/shared/ScrollReveal";
import { Button, buttonVariants } from "@/components/ui/button";
import { usePublicProperty } from "@/hooks/use-public-properties";
import { ApiError } from "@/lib/api-client";
import type { PublicConstructionStatusDetail } from "@/lib/types/construction-status.types";
import type { Property } from "@/lib/types/property.types";
import { useLocale } from "@/lib/providers/locale-provider";

function PropertyBreadcrumb() {
  const { locale, messages } = useLocale();

  return (
    <Link
      href={`/${locale}/properties`}
      className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-primary-text"
    >
      <ArrowLeft size={14} aria-hidden="true" />
      {messages.property.breadcrumb}
    </Link>
  );
}

function PropertyPageShell({
  children,
  showNewsletter,
}: {
  children: ReactNode;
  showNewsletter: boolean;
}) {
  const { locale, messages } = useLocale();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="px-5 pb-20 pt-28 sm:px-8 sm:pt-32 lg:px-12">
        <div className="mx-auto max-w-[1320px]">{children}</div>
      </main>
      {showNewsletter ? <NewsletterSection /> : null}
      <Footer
        locale={locale}
        messages={messages.footer}
        homeLabel={messages.navigation.homeLabel}
      />
    </div>
  );
}

function PropertyDetailsContent({
  property,
  constructionStatus,
}: {
  property: Property;
  constructionStatus: PublicConstructionStatusDetail | null;
}) {
  return (
    <>
      <ScrollReveal />
      <div className="mt-5">
        <PropertyGallery key={property.id} property={property} />
      </div>

      <div className="mt-10 grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <PropertySummary property={property} />
        </div>

        <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <PropertyAtAGlance property={property} />
          {/* Only the form sticks: both cards together are taller than a screen. */}
          <div className="mt-6 min-w-0 lg:sticky lg:top-24">
            <PropertyInquiryForm property={property} />
          </div>
        </aside>

        <div className="min-w-0 space-y-10 lg:col-start-1 lg:row-start-2">
          <PropertySpecifications property={property} />
          <PropertyAmenities property={property} />
          <PropertyFloorPlans property={property} />
          <PropertyVideo property={property} />
          <PropertyConstructionProgress
            property={property}
            status={constructionStatus}
          />
          <PropertyLocation property={property} />
        </div>
      </div>
    </>
  );
}

function PropertyNotFound() {
  const { locale, messages } = useLocale();

  return (
    <div className="mt-10 rounded-[6px] border border-border bg-card p-8 sm:p-10">
      <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary-text">
        <Building2 size={22} aria-hidden="true" />
      </span>
      <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary-text">
        {messages.property.unavailableEyebrow}
      </p>
      <h1 className="mt-3 font-serif text-3xl text-foreground sm:text-4xl">
        {messages.property.notFoundTitle}
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
        {messages.property.notFoundDescription}
      </p>
      <Link
        href={`/${locale}/properties`}
        className={buttonVariants({ className: "mt-6 h-10 px-5" })}
      >
        {messages.property.browseProperties}
      </Link>
    </div>
  );
}

function PropertyLoadError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const { messages } = useLocale();

  return (
    <div
      role="alert"
      className="mt-10 rounded-[6px] border border-border bg-card p-8 sm:p-10"
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary-text">
        {messages.property.errorEyebrow}
      </p>
      <h1 className="mt-3 font-serif text-3xl text-foreground sm:text-4xl">
        {messages.property.loadErrorTitle}
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
        {message}
      </p>
      <Button type="button" onClick={onRetry} className="mt-6 h-10 px-5">
        {messages.property.tryAgain}
      </Button>
    </div>
  );
}

export default function PropertyDetailsClient({
  slug,
  initialProperty,
  constructionStatus,
}: {
  slug: string;
  initialProperty: Property;
  constructionStatus: PublicConstructionStatusDetail | null;
}) {
  const { messages } = useLocale();
  const { data, isPending, isError, error, refetch } = usePublicProperty(
    slug,
    initialProperty,
  );
  const property = !isError ? data : undefined;

  const isNotFound =
    isError && error instanceof ApiError && error.status === 404;
  const errorMessage =
    error instanceof Error ? error.message : messages.property.pleaseTryAgain;

  return (
    <PropertyPageShell showNewsletter={Boolean(property)}>
      <PropertyBreadcrumb />

      {isPending ? (
        <div className="mt-5">
          <PropertyDetailsSkeleton />
        </div>
      ) : null}

      {isNotFound ? <PropertyNotFound /> : null}

      {isError && !isNotFound ? (
        <PropertyLoadError
          message={errorMessage}
          onRetry={() => void refetch()}
        />
      ) : null}

      {property ? (
        <PropertyDetailsContent
          property={property}
          constructionStatus={constructionStatus}
        />
      ) : null}
    </PropertyPageShell>
  );
}
