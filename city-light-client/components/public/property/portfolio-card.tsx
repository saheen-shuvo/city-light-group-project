"use client";

import Link from "next/link";
import { ArrowRight, Bath, BedDouble, MapPin, Ruler } from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import {
  formatPropertyAmount,
  formatPropertyLabel,
  getPropertyCoverImage,
  getPropertyLocation,
  localizedTermName,
} from "@/lib/property-format";
import { useLocale } from "@/lib/providers/locale-provider";
import type { Property } from "@/lib/types/property.types";

// Clear glass: a faint tint over the blurred photo. The text shadow keeps the
// words readable on bright skies.
const badgeClassName =
  "rounded-sm border border-(--on-image-glass-border) bg-(--on-image-glass) px-2 py-0.5 text-[10px] font-semibold uppercase leading-3.5 tracking-[0.08em] text-(--on-image) backdrop-blur-md backdrop-saturate-150 [text-shadow:0_0_1px_var(--on-image-shadow),0_1px_3px_var(--on-image-text-shadow)]";

/** The project card used on the home, Our Projects and NRB pages. */
export default function PortfolioCard({
  property,
  // Fits three columns in a 1180px container. Wider grids pass their own.
  imageSizes = "(min-width: 1276px) 378px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 100vw",
}: {
  property: Property;
  imageSizes?: string;
}) {
  const { locale, messages } = useLocale();
  const text = messages.listing;
  const location = getPropertyLocation(property);
  const category =
    property.category &&
    localizedTermName(
      property.category,
      messages.property.categoryNames,
      locale,
    );
  // Bangla joins a number and its counter word without a space: ৩টি.
  const gap = locale === "bn" ? "" : " ";

  // Land is measured by its plot; `area` on buildings is floor space.
  let size: string | null = null;
  if (property.type === "LAND" && property.landArea) {
    const unit =
      property.landAreaUnit === "KATHA"
        ? text.katha
        : formatPropertyLabel(property.landAreaUnit ?? "");
    size = `${formatPropertyAmount(property.landArea, locale)} ${unit}`.trim();
  } else if (property.area) {
    const amount = formatPropertyAmount(property.area, locale);
    size = property.type === "LAND" ? amount : `${amount} ${text.sqft}`;
  }

  const specs = [
    property.bedrooms !== null && {
      icon: BedDouble,
      label: `${formatPropertyAmount(property.bedrooms, locale)}${gap}${messages.propertyCard.beds}`,
    },
    property.bathrooms !== null && {
      icon: Bath,
      label: `${formatPropertyAmount(property.bathrooms, locale)}${gap}${messages.propertyCard.baths}`,
    },
    size !== null && { icon: Ruler, label: size },
  ].filter((spec) => spec !== false);

  const imageAlt =
    category && location
      ? text.imageAlt
          .replace("{title}", property.title)
          .replace("{category}", category)
          .replace("{location}", location)
      : property.title;

  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card shadow-[var(--property-card-shadow)] transition-[translate,box-shadow,border-color] duration-[250ms] ease-out hover:border-gold/50 hover:shadow-[var(--property-card-shadow-hover)] has-[a:focus-visible]:border-gold has-[a:focus-visible]:shadow-[var(--property-card-shadow-hover)] has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring/50 motion-safe:hover:-translate-y-[3px] motion-safe:has-[a:focus-visible]:-translate-y-[3px] motion-reduce:transition-none">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <PropertyImage
          src={getPropertyCoverImage(property)}
          alt={imageAlt}
          sizes={imageSizes}
          imageClassName="object-cover transition-[scale] duration-300 ease-out motion-safe:group-hover:scale-[1.03] motion-safe:group-has-[a:focus-visible]:scale-[1.03]"
          fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
        />
        <div className="absolute inset-x-3 top-3 flex flex-wrap items-start gap-1.5">
          <p className={badgeClassName}>
            {messages.property.statuses[property.status]}
          </p>
          {property.isFeatured ? (
            <p className={badgeClassName}>
              {messages.propertyCard.featured}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
          {category ?? messages.property.types[property.type]}
        </p>
        <h3 className="mt-2 break-words font-serif text-2xl leading-snug text-foreground">
          {/* The only link: its ::after stretches over the whole card. */}
          <Link
            href={`/${locale}/properties/${encodeURIComponent(property.slug)}`}
            className="outline-none after:absolute after:inset-0 after:z-10"
          >
            {property.title}
          </Link>
        </h3>
        {location ? (
          <p className="mt-2 flex items-start gap-1.5 text-sm leading-6 text-muted-foreground">
            <MapPin size={15} aria-hidden="true" className="mt-1 shrink-0 text-gold" />
            <span className="min-w-0 break-words">{location}</span>
          </p>
        ) : null}

        <div className="mt-auto pt-5">
          {specs.length > 0 ? (
            <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4 text-xs text-foreground">
              {specs.map(({ icon: Icon, label }) => (
                <li key={label} className="inline-flex items-center gap-1.5">
                  <Icon
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="text-muted-foreground"
                  />
                  {label}
                </li>
              ))}
            </ul>
          ) : null}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span
              aria-hidden="true"
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-text"
            >
              {text.viewProject}
              <ArrowRight
                size={14}
                className="transition-[translate] duration-[250ms] ease-out motion-safe:group-hover:translate-x-1 motion-safe:group-has-[a:focus-visible]:translate-x-1"
              />
            </span>
            {property.price !== null ? (
              <p className="text-sm font-semibold text-foreground">
                {formatPropertyAmount(property.price, locale)}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
