import Image from "next/image";
import StarRating from "@/components/public/testimonials/StarRating";
import type { Locale } from "@/lib/i18n";
import type { Testimonial } from "@/lib/testimonials";

export default function ReviewCard({
  review,
  locale,
  ratingLabel,
}: {
  review: Testimonial;
  locale: Locale;
  ratingLabel: string;
}) {
  return (
    <figure className="flex w-[78vw] max-w-[300px] shrink-0 flex-col rounded-2xl border border-border bg-card p-7 text-card-foreground shadow-sm transition-[transform,box-shadow,border-color] duration-500 hover:-translate-y-1 hover:border-gold/60 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:w-[380px] sm:max-w-none">
      <StarRating rating={review.rating} label={ratingLabel} />
      <blockquote className="mt-5 flex-1 text-sm leading-6 text-foreground">
        “{review.quote[locale]}”
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        <Image
          src={review.image}
          alt=""
          width={48}
          height={48}
          className="size-11 shrink-0 rounded-full object-cover"
        />
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-foreground">
            {review.name}
          </span>
          <span className="block text-xs text-muted-foreground">
            {review.role[locale]}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
