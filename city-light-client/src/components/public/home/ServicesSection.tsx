import Link from "next/link";
import { ArrowUpRight, KeyRound, Search, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import SectionHeading from "@/components/public/shared/SectionHeading";

const services: {
  title: string;
  description: string;
  icon: LucideIcon;
  number: string;
}[] = [
  {
    title: "Find a home",
    description:
      "A clear, considered search for a property that fits your life today and where you want to go next.",
    icon: Search,
    number: "01",
  },
  {
    title: "Make your move",
    description:
      "Practical, personal guidance to help you navigate decisions with confidence and care.",
    icon: KeyRound,
    number: "02",
  },
  {
    title: "Explore what’s next",
    description:
      "Thoughtful property advice for new opportunities, changing needs and future plans.",
    icon: Sparkles,
    number: "03",
  },
];

export default function ServicesSection() {
  return (
    <section
      id="services"
      className="scroll-mt-20 bg-secondary px-5 py-24 sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-12 md:mb-14">
          <SectionHeading
            eyebrow="Here for every next step"
            title="Property, made more personal."
            description="Whether you’re just beginning or ready to make a move, we’ll meet you where you are."
          />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {services.map(({ title, description, icon: Icon, number }) => (
            <article
              key={number}
              className="group relative flex min-h-[270px] flex-col rounded-[4px] border border-border bg-background p-7 transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[0_14px_36px_rgba(26,42,33,0.08)] sm:p-8"
            >
              <span className="absolute right-7 top-7 text-[10px] tracking-[0.16em] text-muted-foreground">
                {number}
              </span>
              <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <h3 className="mt-8 font-serif text-[25px] text-foreground">
                {title}
              </h3>
              <p className="mt-3 max-w-[320px] text-sm leading-6 text-muted-foreground">
                {description}
              </p>
              <Link
                href="#contact"
                aria-label={`Learn more about ${title}`}
                className="absolute bottom-7 right-7 flex size-9 items-center justify-center rounded-full border border-border text-primary transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
