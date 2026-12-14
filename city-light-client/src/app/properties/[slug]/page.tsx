"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Bath, BedDouble, Ruler } from "lucide-react";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import PropertyImage from "@/components/public/shared/PropertyImage";
import { usePublicProperty } from "@/hooks/use-public-properties";
import { ApiError } from "@/services/api-client";
import type { Property } from "@/types/property.types";

function formatAmount(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(
        amount,
      )
    : value;
}

function formatLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function PropertyDetails({ property }: { property: Property }) {
  const gallery = [
    ...new Set(
      [property.thumbnail, ...property.images]
        .filter((source): source is string => Boolean(source?.trim()))
        .map((source) => source.trim()),
    ),
  ];
  const location = [
    property.location.area,
    property.location.name,
    property.location.city,
  ]
    .filter((value): value is string => Boolean(value))
    .filter((value, index, values) => values.indexOf(value) === index)
    .join(", ");

  return (
    <article>
      <Link
        href="/properties"
        className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#29443a] hover:text-[#9b8054]"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        All properties
      </Link>

      <div className="grid gap-3 md:grid-cols-[1.5fr_1fr]">
        <div className="relative aspect-[1.4] overflow-hidden rounded bg-[#e7e6df] md:row-span-2 md:aspect-auto md:min-h-[480px]">
          <PropertyImage
            src={gallery[0] ?? null}
            alt={property.title}
            sizes="(max-width: 768px) 100vw, 60vw"
            imageClassName="object-cover"
            fallbackClassName="absolute inset-0 bg-[#e7e6df] text-[#737970]"
          />
        </div>
        {gallery.slice(1, 3).map((source, index) => (
          <div
            key={source}
            className="relative aspect-[1.7] overflow-hidden rounded bg-[#e7e6df]"
          >
            <PropertyImage
              src={source}
              alt={`${property.title} image ${index + 2}`}
              sizes="(max-width: 768px) 100vw, 40vw"
              imageClassName="object-cover"
              fallbackClassName="absolute inset-0 bg-[#e7e6df] text-[#737970]"
            />
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9b8054]">
            {property.category.name}
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-[#203630] sm:text-5xl">
            {property.title}
          </h1>
          <p className="mt-4 text-sm text-[#737970]">
            {location || property.address || "Location not specified"}
          </p>
          <div className="mt-8 border-t border-[#e4e3db] pt-7">
            <h2 className="font-serif text-2xl text-[#203630]">Overview</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[#59635c]">
              {property.description}
            </p>
          </div>
          {property.address && (
            <div className="mt-8 border-t border-[#e4e3db] pt-7">
              <h2 className="font-serif text-2xl text-[#203630]">Address</h2>
              <p className="mt-3 text-sm leading-6 text-[#59635c]">
                {property.address}
              </p>
            </div>
          )}
        </div>

        <aside className="h-fit rounded bg-white p-6 shadow-[0_8px_28px_rgba(26,42,33,0.045)]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9b8054]">
            {formatLabel(property.status)}
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#29443a]">
            {property.price === null
              ? "Price not listed"
              : formatAmount(property.price)}
          </p>
          <dl className="mt-6 space-y-4 border-t border-[#ecebe5] pt-5 text-sm text-[#59635c]">
            <div className="flex justify-between gap-3">
              <dt>Type</dt>
              <dd className="text-right font-medium text-[#203630]">
                {formatLabel(property.type)}
              </dd>
            </div>
            {property.bedrooms !== null && (
              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex items-center gap-2">
                  <BedDouble size={16} aria-hidden="true" />
                  Bedrooms
                </dt>
                <dd className="font-medium text-[#203630]">
                  {property.bedrooms}
                </dd>
              </div>
            )}
            {property.bathrooms !== null && (
              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex items-center gap-2">
                  <Bath size={16} aria-hidden="true" />
                  Bathrooms
                </dt>
                <dd className="font-medium text-[#203630]">
                  {property.bathrooms}
                </dd>
              </div>
            )}
            {property.area !== null && (
              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex items-center gap-2">
                  <Ruler size={16} aria-hidden="true" />
                  Area
                </dt>
                <dd className="font-medium text-[#203630]">
                  {formatAmount(property.area)}
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-3">
              <dt>Category</dt>
              <dd className="text-right font-medium text-[#203630]">
                {property.category.name}
              </dd>
            </div>
            {property.isFeatured && (
              <div className="flex justify-between gap-3">
                <dt>Listing</dt>
                <dd className="font-medium text-[#203630]">Featured</dd>
              </div>
            )}
          </dl>
        </aside>
      </div>
    </article>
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

  useEffect(() => {
    if (isLegacyUuid && data && data.slug !== slug) {
      router.replace(`/properties/${encodeURIComponent(data.slug)}`);
    }
  }, [data, isLegacyUuid, router, slug]);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#f8f7f2] px-5 pb-24 pt-32 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1320px]">
          {(isPending || (isLegacyUuid && data?.slug !== slug)) && (
            <div
              role="status"
              className="animate-pulse rounded bg-white p-8 text-sm text-[#737970]"
            >
              Loading property details…
            </div>
          )}
          {isError && error instanceof ApiError && error.status === 404 && (
            <div className="rounded bg-white p-8 text-center">
              <h1 className="font-serif text-3xl text-[#203630]">
                Property not found
              </h1>
              <p className="mt-3 text-sm text-[#737970]">
                This property may no longer be available.
              </p>
              <Link
                href="/properties"
                className="mt-6 inline-flex text-xs font-semibold uppercase tracking-[0.12em] text-[#29443a] underline"
              >
                Browse properties
              </Link>
            </div>
          )}
          {isError && !(error instanceof ApiError && error.status === 404) && (
            <div
              role="alert"
              className="rounded bg-white p-8 text-sm text-[#783b32]"
            >
              <h1 className="font-serif text-2xl">
                Unable to load this property
              </h1>
              <p className="mt-3">
                {error instanceof Error ? error.message : "Please try again."}
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}
          {!isPending &&
            !isError &&
            data &&
            !(isLegacyUuid && data.slug !== slug) && (
            <PropertyDetails property={data} />
            )}
        </div>
      </main>
      <Footer />
      <FloatingContactButtons />
    </>
  );
}
