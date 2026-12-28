import ReviewCard from "@/components/public/testimonials/ReviewCard";
import type { Locale } from "@/lib/i18n";
import type { Testimonial } from "@/lib/testimonials";
import "@/styles/testimonials/testimonials.css";

export default function ReviewMarquee({
  reviews,
  locale,
  label,
  ratingLabel,
}: {
  reviews: Testimonial[];
  locale: Locale;
  label: string;
  ratingLabel: string;
}) {
  return (
    // Focusable so keyboard users can pause it, like hovering does.
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="marquee"
    >
      <div className="marquee__track">
        {/* The second copy makes the loop seamless and is hidden from AT. */}
        {[false, true].map((isCopy) => (
          <ul
            key={String(isCopy)}
            aria-hidden={isCopy || undefined}
            className={`marquee__group ${isCopy ? "marquee__group--copy" : ""}`}
          >
            {reviews.map((review) => (
              <li key={review.id} className="flex">
                <ReviewCard
                  review={review}
                  locale={locale}
                  ratingLabel={ratingLabel}
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
