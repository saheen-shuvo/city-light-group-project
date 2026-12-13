"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PropertyCard from "@/components/public/home/PropertyCard";
import SectionHeading from "@/components/public/shared/SectionHeading";
import { useFeaturedProperties } from "@/hooks/use-public-properties";

export default function FeaturedProperties() {
  const { data, isPending, isError, error, refetch } = useFeaturedProperties();

  return (
    <section
      id="properties"
      className="scroll-mt-24 bg-[#f8f7f2] px-5 py-24 sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto max-w-330">
        <div className="mb-12 flex flex-col justify-between gap-7 md:mb-14 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="A few places to inspire"
            title="Homes with a point of view."
            description="Discover considered homes chosen for their character, quality and potential to feel like yours."
          />
          <Link
            href="/properties"
            className="group inline-flex shrink-0 items-center gap-3 border-b border-[#bca77e] pb-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#29443a] transition-colors hover:text-[#9b8054]"
          >
            View all properties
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
                className="animate-pulse overflow-hidden rounded-[6px] bg-white"
              >
                <div className="aspect-[1.42] bg-[#e7e6df]" />
                <div className="space-y-3 p-5 sm:p-6">
                  <div className="h-3 w-1/3 rounded bg-[#e7e6df]" />
                  <div className="h-6 w-2/3 rounded bg-[#e7e6df]" />
                  <div className="h-3 w-1/2 rounded bg-[#e7e6df]" />
                </div>
              </div>
            ))}
          {isError && (
            <div
              role="alert"
              className="col-span-full rounded bg-white p-6 text-sm text-[#783b32]"
            >
              <p>
                Could not load properties:{" "}
                {error instanceof Error ? error.message : "Please try again."}
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-3 font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}
          {!isPending && !isError && data?.properties.length === 0 && (
            <p className="col-span-full py-10 text-center text-sm text-[#737970]">
              No featured properties are available right now.
            </p>
          )}
          {!isPending &&
            !isError &&
            data?.properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
        </div>
      </div>
    </section>
  );
}
