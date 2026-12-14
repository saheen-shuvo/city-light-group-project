import Link from "next/link";
import { ArrowUpRight, Bath, BedDouble, Ruler } from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import type { Property } from "@/types/property.types";

interface PropertyCardProps {
  property: Property;
}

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

function getLocationLabel(property: Property) {
  const location = [property.location.name, property.location.city]
    .filter((value): value is string => Boolean(value))
    .join(", ");

  return location || property.address || "Location not specified";
}

export default function PropertyCard({ property }: PropertyCardProps) {
  const image =
    property.thumbnail?.trim() ||
    property.images.find((source) => source.trim()) ||
    null;

  return (
    <article className="group overflow-hidden rounded-[6px] bg-white shadow-[0_8px_28px_rgba(26,42,33,0.045)] transition-shadow duration-300 hover:shadow-[0_18px_48px_rgba(26,42,33,0.12)]">
      <div className="relative aspect-[1.42] overflow-hidden bg-[#e7e6df]">
        <PropertyImage
          src={image}
          alt={property.title}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          imageClassName="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          fallbackClassName="absolute inset-0 bg-[#e7e6df] text-[#737970]"
        />
        <span className="absolute left-4 top-4 rounded-full bg-[#f8f7f2]/95 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#29443a]">
          {property.isFeatured ? "Featured" : formatLabel(property.type)}
        </span>
      </div>
      <div className="p-5 sm:p-6">
        <p className="flex items-center gap-1.5 text-xs text-[#81857b]">
          <span className="size-1.5 rounded-full bg-[#a58b5e]" />
          {getLocationLabel(property)}
        </p>
        <div className="mt-2 flex items-start justify-between gap-3">
          <div>
            <h3 className="font-serif text-[23px] leading-tight text-[#203630]">
              {property.title}
            </h3>
            <p className="mt-1 text-xs text-[#85877e]">
              {formatLabel(property.type)} · {formatLabel(property.status)}
            </p>
          </div>
          {property.price !== null && (
            <p className="shrink-0 pt-1 text-sm font-semibold text-[#29443a]">
              {formatAmount(property.price)}
            </p>
          )}
        </div>
        {(property.bedrooms !== null ||
          property.bathrooms !== null ||
          property.area !== null) && (
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#ecebe5] pt-4 text-[11px] text-[#737970]">
            {property.bedrooms !== null && (
              <span className="inline-flex items-center gap-1.5">
                <BedDouble size={15} aria-hidden="true" />
                {property.bedrooms} beds
              </span>
            )}
            {property.bathrooms !== null && (
              <span className="inline-flex items-center gap-1.5">
                <Bath size={15} aria-hidden="true" />
                {property.bathrooms} baths
              </span>
            )}
            {property.area !== null && (
              <span className="inline-flex items-center gap-1.5">
                <Ruler size={14} aria-hidden="true" />
                {formatAmount(property.area)}
              </span>
            )}
          </div>
        )}
        <Link
          href={`/properties/${encodeURIComponent(property.slug)}`}
          aria-label={`View details for ${property.title}`}
          className="mt-5 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#29443a] transition-colors hover:text-[#9b8054]"
        >
          View details
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
