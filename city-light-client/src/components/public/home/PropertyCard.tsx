import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bath, BedDouble, Ruler } from "lucide-react";

export interface PropertyCardData {
  title: string;
  location: string;
  price: string;
  type: string;
  bedrooms: number;
  bathrooms: number;
  area: string;
  image: string;
  imageAlt: string;
  featured: boolean;
}

interface PropertyCardProps {
  property: PropertyCardData;
}

export default function PropertyCard({ property }: PropertyCardProps) {
  return (
    <article className="group overflow-hidden rounded-[6px] bg-white shadow-[0_8px_28px_rgba(26,42,33,0.045)] transition-shadow duration-300 hover:shadow-[0_18px_48px_rgba(26,42,33,0.12)]">
      <div className="relative aspect-[1.42] overflow-hidden bg-[#e7e6df]">
        <Image
          src={property.image}
          alt={property.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <span className="absolute left-4 top-4 rounded-full bg-[#f8f7f2]/95 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#29443a]">
          {property.featured ? "Featured" : property.type}
        </span>
      </div>
      <div className="p-5 sm:p-6">
        <p className="flex items-center gap-1.5 text-xs text-[#81857b]">
          <span className="size-1.5 rounded-full bg-[#a58b5e]" />
          {property.location}
        </p>
        <div className="mt-2 flex items-start justify-between gap-3">
          <div>
            <h3 className="font-serif text-[23px] leading-tight text-[#203630]">
              {property.title}
            </h3>
            <p className="mt-1 text-xs text-[#85877e]">{property.type}</p>
          </div>
          <p className="shrink-0 pt-1 text-sm font-semibold text-[#29443a]">
            {property.price}
          </p>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#ecebe5] pt-4 text-[11px] text-[#737970]">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble size={15} aria-hidden="true" />
            {property.bedrooms} beds
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Bath size={15} aria-hidden="true" />
            {property.bathrooms} baths
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Ruler size={14} aria-hidden="true" />
            {property.area}
          </span>
        </div>
        <Link
          href="#contact"
          aria-label={`Ask us about ${property.title}`}
          className="mt-5 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#29443a] transition-colors hover:text-[#9b8054]"
        >
          View details
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
