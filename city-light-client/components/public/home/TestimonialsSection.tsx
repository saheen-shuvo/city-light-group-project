import { Star } from "lucide-react";
import SectionHeading from "@/components/public/shared/SectionHeading";
import type { Messages } from "@/lib/i18n";

const testimonialNames = ["A. Rahman", "N. Hasan", "S. Ahmed"];

export default function TestimonialsSection({
  messages,
}: {
  messages: Messages["home"]["testimonials"];
}) {
  return (
    <section className="bg-background px-5 py-24 sm:px-8 sm:py-28 lg:px-12">
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-12 md:mb-14">
          <SectionHeading
            eyebrow={messages.eyebrow}
            title={messages.title}
            align="center"
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {messages.quotes.map((quote, index) => {
            const name = testimonialNames[index];
            const detail =
              index === 2 ? messages.propertyClient : messages.homebuyer;

            return (
            <figure
              key={name}
              className="flex min-h-[250px] flex-col rounded-[4px] border border-border bg-card p-6 sm:p-8"
            >
              <div
                aria-label={messages.rating}
                className="flex gap-1 text-gold"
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
              <blockquote className="mt-5 flex-1 font-serif text-[20px] leading-[1.55] text-foreground">
                “{quote}”
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-4">
                <span className="flex size-9 items-center justify-center rounded-full bg-accent font-serif text-sm text-primary">
                  {name.charAt(0)}
                </span>
                <span>
                  <span className="block text-xs font-semibold text-foreground">
                    {name}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-muted-foreground">
                    {detail}
                  </span>
                </span>
              </figcaption>
            </figure>
            );
          })}
        </div>
        <p className="mt-5 text-center text-[11px] text-muted-foreground">
          {messages.disclaimer}
        </p>
      </div>
    </section>
  );
}
