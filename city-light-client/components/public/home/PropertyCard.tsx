"use client";

import Link from "next/link";
import { ArrowUpRight, Bath, BedDouble, Ruler } from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import { useLocale } from "@/lib/providers/locale-provider";
import type { Property } from "@/lib/types/property.types";

interface PropertyCardProps {
  property: Property;
  priority?: boolean;
}

function formatAmount(value: string, locale: "en" | "bn") {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-BD", {
        maximumFractionDigits: 2,
      }).format(
        amount,
      )
    : value;
}

function getLocationLabel(property: Property, fallback: string) {
  const location = [property.location.name, property.location.city]
    .filter((value): value is string => Boolean(value))
    .join(", ");

  return location || property.address || fallback;
}

export default function PropertyCard({
  property,
  priority = false,
}: PropertyCardProps) {
  const { locale, messages } = useLocale();
  const image =
    property.thumbnail?.trim() ||
    property.images.find((source) => source.trim()) ||
    null;

  return (
    <article className="group relative overflow-hidden rounded-[6px] bg-card shadow-[0_8px_28px_rgba(26,42,33,0.045)] transition-shadow duration-300 hover:shadow-[0_18px_48px_rgba(26,42,33,0.12)]">
      <Link
        href={`/${locale}/properties/${encodeURIComponent(property.slug)}`}
        aria-label={messages.propertyCard.viewDetailsFor.replace(
          "{title}",
          property.title,
        )}
        className="absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      />
      <div className="relative aspect-[1.42] overflow-hidden bg-muted">
        <PropertyImage
          src={image}
          alt={property.title}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority={priority}
          imageClassName="object-contain transition-transform duration-700 group-hover:scale-[1.04]"
          fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
        />
        <span className="absolute left-4 top-4 rounded-full bg-background/95 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-primary-text">
          {property.isFeatured
            ? messages.propertyCard.featured
            : messages.property.types[property.type]}
        </span>
      </div>
      <div className="p-5 sm:p-6">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-gold" />
          {getLocationLabel(property, messages.propertyCard.locationNotSpecified)}
        </p>
        <div className="mt-2 flex items-start justify-between gap-3">
          <div>
            <h3 className="font-serif text-[23px] leading-tight text-foreground">
              {property.title}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {messages.property.types[property.type]} ·{" "}
              {messages.property.statuses[property.status]}
            </p>
          </div>
          {property.price !== null && (
            <p className="shrink-0 pt-1 text-sm font-semibold text-primary-text">
              {formatAmount(property.price, locale)}
            </p>
          )}
        </div>
        {(property.bedrooms !== null ||
          property.bathrooms !== null ||
          property.area !== null) && (
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 text-[11px] text-muted-foreground">
            {property.bedrooms !== null && (
              <span className="inline-flex items-center gap-1.5">
                <BedDouble size={15} aria-hidden="true" />
                {new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-BD").format(property.bedrooms)}{" "}
                {messages.propertyCard.beds}
              </span>
            )}
            {property.bathrooms !== null && (
              <span className="inline-flex items-center gap-1.5">
                <Bath size={15} aria-hidden="true" />
                {new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-BD").format(property.bathrooms)}{" "}
                {messages.propertyCard.baths}
              </span>
            )}
            {property.area !== null && (
              <span className="inline-flex items-center gap-1.5">
                <Ruler size={14} aria-hidden="true" />
                {formatAmount(property.area, locale)}
              </span>
            )}
          </div>
        )}
        <span className="mt-5 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-text transition-colors group-hover:text-gold">
          {messages.propertyCard.viewDetails}
          <ArrowUpRight
            size={14}
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </article>
  );
}
