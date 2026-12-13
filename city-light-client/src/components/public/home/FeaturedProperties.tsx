import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PropertyCard from "@/components/public/home/PropertyCard";
import SectionHeading from "@/components/public/shared/SectionHeading";

const properties = [
  {
    title: "The Garden Residence",
    location: "Gulshan, Dhaka",
    price: "৳ 2.85 crore",
    type: "Contemporary apartment",
    bedrooms: 3,
    bathrooms: 3,
    area: "2,150 sq ft",
    image: "/images/property-garden-residence.jpg",
    imageAlt: "Light-filled contemporary dining and living space",
    featured: true,
  },
  {
    title: "Terrace House",
    location: "Banani, Dhaka",
    price: "৳ 3.40 crore",
    type: "Townhouse",
    bedrooms: 4,
    bathrooms: 4,
    area: "2,760 sq ft",
    image: "/images/property-terrace-home.jpg",
    imageAlt: "Open-plan residence with a generous living area",
    featured: false,
  },
  {
    title: "Skyline Apartment",
    location: "Dhanmondi, Dhaka",
    price: "৳ 1.95 crore",
    type: "City apartment",
    bedrooms: 3,
    bathrooms: 2,
    area: "1,820 sq ft",
    image: "/images/property-skyline-apartment.jpg",
    imageAlt: "Warm modern apartment with an inviting sitting area",
    featured: false,
  },
];

export default function FeaturedProperties() {
  return (
    <section
      id="properties"
      className="scroll-mt-24 bg-[#f8f7f2] px-5 py-24 sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-12 flex flex-col justify-between gap-7 md:mb-14 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="A few places to inspire"
            title="Homes with a point of view."
            description="Discover considered homes chosen for their character, quality and potential to feel like yours."
          />
          <Link
            href="#contact"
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
          {properties.map((property) => (
            <PropertyCard key={property.title} property={property} />
          ))}
        </div>
        <p className="mt-6 text-center text-[11px] text-[#84877e]">
          Sample listings for presentation purposes.
        </p>
      </div>
    </section>
  );
}
