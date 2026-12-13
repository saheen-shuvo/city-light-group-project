import { Star } from "lucide-react";
import SectionHeading from "@/components/public/shared/SectionHeading";

const testimonials = [
  {
    quote:
      "The whole experience felt thoughtful from the very first conversation. We always knew what came next.",
    name: "A. Rahman",
    detail: "Homebuyer",
  },
  {
    quote:
      "Patient, attentive and genuinely helpful. We found a place that feels like it was meant for us.",
    name: "N. Hasan",
    detail: "Homebuyer",
  },
  {
    quote:
      "Clear advice made a big decision feel manageable. We appreciated the personal attention throughout.",
    name: "S. Ahmed",
    detail: "Property client",
  },
];

export default function TestimonialsSection() {
  return (
    <section className="bg-[#f8f7f2] px-5 py-24 sm:px-8 sm:py-28 lg:px-12">
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-12 md:mb-14">
          <SectionHeading
            eyebrow="Kind words, shared"
            title="A good experience stays with you."
            align="center"
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="flex min-h-[250px] flex-col rounded-[4px] border border-[#e4e3db] bg-white p-6 sm:p-8"
            >
              <div
                aria-label="5 out of 5 stars"
                className="flex gap-1 text-[#ad8e58]"
              >
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    size={13}
                    fill="currentColor"
                    strokeWidth={1}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <blockquote className="mt-5 flex-1 font-serif text-[20px] leading-[1.55] text-[#33473e]">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-[#eeede7] pt-4">
                <span className="flex size-9 items-center justify-center rounded-full bg-[#e9eee8] font-serif text-sm text-[#29443a]">
                  {testimonial.name.charAt(0)}
                </span>
                <span>
                  <span className="block text-xs font-semibold text-[#34483f]">
                    {testimonial.name}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-[#85877e]">
                    {testimonial.detail}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-5 text-center text-[11px] text-[#85877e]">
          Illustrative testimonials for presentation purposes.
        </p>
      </div>
    </section>
  );
}
