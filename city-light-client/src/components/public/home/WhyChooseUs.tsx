import { Compass, Handshake, Leaf, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import SectionHeading from "@/components/public/shared/SectionHeading";
import type { Messages } from "@/lib/i18n";

const reasonIcons: LucideIcon[] = [Handshake, Compass, ShieldCheck, Leaf];

export default function WhyChooseUs({
  messages,
}: {
  messages: Messages["home"]["difference"];
}) {
  return (
    <section className="bg-brand-panel px-5 py-24 text-white sm:px-8 sm:py-28 lg:px-12">
      <div className="mx-auto grid max-w-[1320px] gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <SectionHeading
          eyebrow={messages.eyebrow}
          title={messages.title}
          description={messages.description}
          light
        />
        <div className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
          {messages.reasons.map(({ title, description }, index) => {
            const Icon = reasonIcons[index];

            return (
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
            );
          })}
        </div>
      </div>
    </section>
  );
}
