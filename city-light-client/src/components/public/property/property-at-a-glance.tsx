import {
  Bath,
  BedDouble,
  Building2,
  CalendarDays,
  Layers,
  MapPin,
  Ruler,
  Tag,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  formatPropertyAmount,
  formatPropertyDate,
  formatPropertyLabel,
  getPropertyLocation,
} from "@/lib/property-format";
import type { Property } from "@/types/property.types";

interface PropertyAtAGlanceProps {
  property: Property;
}

export function PropertyAtAGlance({ property }: PropertyAtAGlanceProps) {
  const price = formatPropertyAmount(property.price);
  const area = formatPropertyAmount(property.area);
  const location = getPropertyLocation(property);
  const listedOn = formatPropertyDate(property.createdAt);

  const rows = [
    {
      label: "Type",
      value: formatPropertyLabel(property.type),
      icon: Building2,
    },
    {
      label: "Category",
      value: property.category.name,
      icon: Layers,
    },
    {
      label: "Bedrooms",
      value:
        property.bedrooms !== null ? String(property.bedrooms) : undefined,
      icon: BedDouble,
    },
    {
      label: "Bathrooms",
      value:
        property.bathrooms !== null ? String(property.bathrooms) : undefined,
      icon: Bath,
    },
    {
      label: "Area",
      value: area ?? undefined,
      icon: Ruler,
    },
    {
      label: "Location",
      value: location || undefined,
      icon: MapPin,
    },
    {
      label: "Listed",
      value: listedOn ?? undefined,
      icon: CalendarDays,
    },
  ].filter(
    (row): row is { label: string; value: string; icon: LucideIcon } =>
      Boolean(row.value),
  );

  return (
    <aside
      aria-labelledby="at-a-glance-title"
      className="min-w-0 rounded-2xl border border-border bg-card p-6 shadow-xl"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">
            Price
          </p>
          <p className="mt-2 font-serif text-3xl leading-none text-foreground">
            {price ?? "On request"}
          </p>
        </div>
        <Badge
          variant="outline"
          className="h-6 shrink-0 rounded-full border-primary/30 bg-primary/5 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary"
        >
          {formatPropertyLabel(property.status)}
        </Badge>
      </div>

      <h2
        id="at-a-glance-title"
        className="mt-6 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground"
      >
        At a glance
      </h2>

      <dl className="mt-3 divide-y divide-border border-t border-border">
        {rows.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-start justify-between gap-4 py-3">
            <dt className="inline-flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
              <Icon size={15} className="text-primary" aria-hidden="true" />
              {label}
            </dt>
            <dd className="min-w-0 max-w-[62%] break-words text-right text-sm font-medium text-foreground">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      {property.isFeatured ? (
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
          <Tag size={12} aria-hidden="true" />
          Featured listing
        </p>
      ) : null}
    </aside>
  );
}
