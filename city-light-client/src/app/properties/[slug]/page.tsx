"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Building2 } from "lucide-react";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import { NewsletterSection } from "@/components/public/property/newsletter-section";
import { PropertyAtAGlance } from "@/components/public/property/property-at-a-glance";
import { PropertyDetailsSkeleton } from "@/components/public/property/property-details-skeleton";
import { PropertyGallery } from "@/components/public/property/property-gallery";
import { PropertyInquiryForm } from "@/components/public/property/property-inquiry-form";
import {
  PropertyFloorPlans,
  PropertyLocation,
  PropertyVideo,
} from "@/components/public/property/property-media-sections";
import { PropertySummary } from "@/components/public/property/property-summary";
import { Button, buttonVariants } from "@/components/ui/button";
import { usePublicProperty } from "@/hooks/use-public-properties";
import { ApiError } from "@/services/api-client";
import type { Property } from "@/types/property.types";

function PropertyBreadcrumb() {
  return (
    <Link
      href="/properties"
      className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-primary"
    >
      <ArrowLeft size={14} aria-hidden="true" />
      All properties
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
  return (
    <div className="theme-property-dark min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="px-5 pb-20 pt-28 sm:px-8 sm:pt-32 lg:px-12">
        <div className="mx-auto max-w-[1320px]">{children}</div>
      </main>
      {showNewsletter ? <NewsletterSection /> : null}
      <Footer />
    </div>
  );
}

function PropertyDetailsContent({ property }: { property: Property }) {
  return (
    <>
      <div className="mt-5">
        <PropertyGallery key={property.id} property={property} />
      </div>

      <div className="mt-10 grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <PropertySummary property={property} />
        </div>

        <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="min-w-0 space-y-6 lg:sticky lg:top-24">
            <PropertyAtAGlance property={property} />
            <PropertyInquiryForm property={property} />
          </div>
        </aside>

        <div className="min-w-0 space-y-10 lg:col-start-1 lg:row-start-2">
          <PropertyFloorPlans property={property} />
          <PropertyVideo property={property} />
          <PropertyLocation property={property} />
        </div>
      </div>
    </>
  );
}

function PropertyNotFound() {
  return (
    <div className="mt-10 rounded-2xl border border-border bg-card p-8 sm:p-10">
      <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Building2 size={22} aria-hidden="true" />
      </span>
      <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">
        Property unavailable
      </p>
      <h1 className="mt-3 font-serif text-3xl text-foreground sm:text-4xl">
        Property not found
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
        This property may no longer be available. Browse the current collection
        to find another place worth seeing.
      </p>
      <Link
        href="/properties"
        className={buttonVariants({ className: "mt-6 h-10 px-5" })}
      >
        Browse properties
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
  return (
    <div
      role="alert"
      className="mt-10 rounded-2xl border border-border bg-card p-8 sm:p-10"
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">
        Something went wrong
      </p>
      <h1 className="mt-3 font-serif text-3xl text-foreground sm:text-4xl">
        Unable to load this property
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
        {message}
      </p>
      <Button type="button" onClick={onRetry} className="mt-6 h-10 px-5">
        Try again
      </Button>
    </div>
  );
}

export default function PropertyDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const isLegacyUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      slug,
    );
  const { data, isPending, isError, error, refetch } = usePublicProperty(slug);
  const isRedirecting = isLegacyUuid && Boolean(data) && data?.slug !== slug;
  const property = !isError && !isRedirecting ? data : undefined;

  useEffect(() => {
    if (isLegacyUuid && data && data.slug !== slug) {
      router.replace(`/properties/${encodeURIComponent(data.slug)}`);
    }
  }, [data, isLegacyUuid, router, slug]);

  const isNotFound =
    isError && error instanceof ApiError && error.status === 404;
  const errorMessage =
    error instanceof Error ? error.message : "Please try again.";

  return (
    <PropertyPageShell showNewsletter={Boolean(property)}>
      <PropertyBreadcrumb />

      {isPending || isRedirecting ? (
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

      {property ? <PropertyDetailsContent property={property} /> : null}
    </PropertyPageShell>
  );
}
