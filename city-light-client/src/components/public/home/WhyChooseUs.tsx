import { Compass, Handshake, Leaf, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import SectionHeading from "@/components/public/shared/SectionHeading";

const reasons: {
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    title: "People come first",
    description:
      "We begin by listening, so the advice you receive reflects what matters to you.",
    icon: Handshake,
  },
  {
    title: "A clear way forward",
    description:
      "Thoughtful guidance at every step helps make complex decisions feel simpler.",
    icon: Compass,
  },
  {
    title: "Care in every detail",
    description:
      "From the first conversation to the final details, we stay attentive and present.",
    icon: ShieldCheck,
  },
  {
    title: "Built for the long view",
    description:
      "We look beyond today to help you consider the lasting value of a place.",
    icon: Leaf,
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-brand-panel px-5 py-24 text-white sm:px-8 sm:py-28 lg:px-12">
      <div className="mx-auto grid max-w-[1320px] gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <SectionHeading
          eyebrow="The City Light difference"
          title="Good guidance changes everything."
          description="Property is personal. The experience of finding it should be, too."
          light
        />
        <div className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
          {reasons.map(({ title, description, icon: Icon }, index) => (
            <article
              key={title}
              className="border-t border-white/15 pt-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] tracking-[0.16em] text-gold-soft">
                  0{index + 1}
                </span>
                <Icon
                  size={20}
                  strokeWidth={1.5}
                  className="text-gold-soft"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-5 font-serif text-[23px]">{title}</h3>
              <p className="mt-2 max-w-[320px] text-sm leading-6 text-white/65">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
