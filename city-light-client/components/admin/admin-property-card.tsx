"use client";

import { useState } from "react";
import {
  Bath,
  BedDouble,
  ListChecks,
  MapPin,
  Pencil,
  Ruler,
  Trash2,
} from "lucide-react";
import PropertyImage from "@/components/public/shared/PropertyImage";
import { Button } from "@/components/ui/button";
import { AdminPropertyDeleteDialog } from "@/components/admin/admin-property-delete-dialog";
import { AdminPropertyEditDialog } from "@/components/admin/admin-property-edit-dialog";
import { getPropertyAmenities } from "@/lib/property-format";
import type { Property } from "@/lib/types/property.types";

interface AdminPropertyCardProps {
  property: Property;
}

function formatAmount(value: string) {
  const amount = Number(value);

  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amount)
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
  return (
    [property.location.name, property.location.city, property.location.area]
      .filter((value): value is string => Boolean(value))
      .join(", ") ||
    property.address ||
    "Location not specified"
  );
}

export function AdminPropertyCard({ property }: AdminPropertyCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const image =
    property.thumbnail?.trim() ||
    property.images.find((source) => source.trim()) ||
    null;
  const amenityCount = getPropertyAmenities(property).length;

  return (
    <>
      <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-[0_8px_28px_rgba(26,42,33,0.045)]">
        <div className="relative aspect-[1.55] overflow-hidden bg-muted">
          <PropertyImage
            src={image}
            alt={property.title}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            imageClassName="object-contain"
            fallbackClassName="absolute inset-0 bg-muted text-muted-foreground"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-primary px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-white">
              {property.isPublished ? "Published" : "Draft"}
            </span>
            {property.isFeatured && (
              <span className="rounded-full bg-gold-soft px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-gold-foreground">
                Featured
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin size={13} aria-hidden="true" />
            {getLocationLabel(property)}
          </p>

          <div className="mt-2 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-serif text-xl leading-tight text-foreground">
                {property.title}
              </h2>
              <p className="mt-1 truncate text-[11px] text-muted-foreground">
                {property.category.name} · {formatLabel(property.type)}
              </p>
            </div>
            {property.price !== null && (
              <p className="shrink-0 text-sm font-semibold text-primary-text">
                {formatAmount(property.price)}
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-muted-foreground">
            <span className="rounded bg-secondary px-2 py-1 font-medium text-muted-foreground">
              {formatLabel(property.status)}
            </span>
            {property.bedrooms !== null && (
              <span className="inline-flex items-center gap-1.5">
                <BedDouble size={14} aria-hidden="true" />
                {property.bedrooms} beds
              </span>
            )}
            {property.bathrooms !== null && (
              <span className="inline-flex items-center gap-1.5">
                <Bath size={14} aria-hidden="true" />
                {property.bathrooms} baths
              </span>
            )}
            {property.area !== null && (
              <span className="inline-flex items-center gap-1.5">
                <Ruler size={13} aria-hidden="true" />
                {formatAmount(property.area)}
              </span>
            )}
            {amenityCount > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <ListChecks size={14} aria-hidden="true" />
                {amenityCount} {amenityCount === 1 ? "amenity" : "amenities"}
              </span>
            )}
          </div>

          <p className="mt-4 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {property.description}
          </p>

          <div className="mt-auto flex gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="h-9 flex-1 border-border text-primary-text hover:bg-background"
            >
              <Pencil aria-hidden="true" />
              Edit
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setIsDeleting(true)}
              className="h-9"
            >
              <Trash2 aria-hidden="true" />
              Delete
            </Button>
          </div>
        </div>
      </article>

      {isEditing && (
        <AdminPropertyEditDialog
          property={property}
          open={isEditing}
          onOpenChange={setIsEditing}
        />
      )}

      {isDeleting && (
        <AdminPropertyDeleteDialog
          property={property}
          open={isDeleting}
          onOpenChange={setIsDeleting}
        />
      )}
    </>
  );
}
