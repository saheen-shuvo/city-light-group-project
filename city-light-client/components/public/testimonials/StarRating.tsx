import { Star } from "lucide-react";

export default function StarRating({
  rating,
  label,
}: {
  rating: number;
  label: string;
}) {
  return (
    <div
      role="img"
      aria-label={label.replace("{rating}", String(rating))}
      className="flex gap-1 text-gold"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={16}
          className={index < rating ? "fill-current" : ""}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}
