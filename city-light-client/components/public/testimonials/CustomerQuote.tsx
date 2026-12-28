import Image from "next/image";
import StarRating from "@/components/public/testimonials/StarRating";
import type { Locale } from "@/lib/i18n";
import type { Testimonial } from "@/lib/testimonials";

/** A customer's words with their rating and identity, for the story blocks. */
export default function CustomerQuote({
  testimonial,
  locale,
  ratingLabel,
}: {
  testimonial: Testimonial;
  locale: Locale;
  ratingLabel: string;
}) {
  return (
    <figure className="mt-8 border-t border-border pt-8">
      <StarRating rating={testimonial.rating} label={ratingLabel} />
      <blockquote className="mt-4 font-serif text-[23px] leading-8 text-foreground">
        “{testimonial.quote[locale]}”
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        <Image
          src={testimonial.image}
          alt=""
          width={48}
          height={48}
          className="size-12 shrink-0 rounded-full object-cover"
        />
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-foreground">
            {testimonial.name}
          </span>
          <span className="block text-xs text-muted-foreground">
            {testimonial.role[locale]}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
