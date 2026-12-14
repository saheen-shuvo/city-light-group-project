import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function CTASection() {
  return (
    <section className="bg-warm-surface px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
      <div className="mx-auto flex max-w-[1120px] flex-col items-start justify-between gap-8 md:flex-row md:items-center">
        <div>
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-gold">
            A good next step starts here
          </p>
          <h2 className="max-w-[660px] font-serif text-[clamp(2.25rem,4.5vw,4rem)] leading-[1.08] tracking-[-0.035em] text-foreground">
            Let&apos;s find a place that feels like yours.
          </h2>
          <p className="mt-4 max-w-[480px] text-sm leading-7 text-muted-foreground">
            Tell us what you&apos;re looking for. We&apos;d love to help you
            find your next place.
          </p>
        </div>
        <Link
          href="#contact"
          className="group inline-flex shrink-0 items-center gap-3 rounded-full bg-primary px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-primary-hover"
        >
          Start a conversation
          <ArrowRight
            size={15}
            className="transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </div>
    </section>
  );
}
