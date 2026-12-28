import type { ReactNode } from "react";
import Image from "next/image";

/** A large photograph beside a column of text, used to build the story blocks. */
export default function EditorialSection({
  id,
  eyebrow,
  title,
  image,
  imageAlt,
  imageSide,
  tinted = false,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  image: string;
  imageAlt: string;
  /** Side the photograph sits on at large screens. It is on top on mobile. */
  imageSide: "left" | "right";
  tinted?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className={`px-5 py-20 sm:px-8 sm:py-28 lg:px-12 ${
        tinted ? "bg-warm-surface" : "bg-background"
      }`}
    >
      <div className="reveal mx-auto grid max-w-[1220px] items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <div
          className={`group relative aspect-[4/3] overflow-hidden rounded-sm border border-border bg-muted shadow-lg lg:col-span-7 ${
            imageSide === "right" ? "lg:order-2" : ""
          }`}
        >
          <Image
            src={image}
            alt={imageAlt}
            fill
            sizes="(min-width: 1024px) 700px, 100vw"
            className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>

        <div className="min-w-0 lg:col-span-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold">
            {eyebrow}
          </p>
          <h2
            id={id}
            className="mt-4 text-balance font-serif text-[clamp(2.3rem,4.4vw,4rem)] leading-[1.08] tracking-[-0.035em] text-foreground"
          >
            {title}
          </h2>
          {children}
        </div>
      </div>
    </section>
  );
}
