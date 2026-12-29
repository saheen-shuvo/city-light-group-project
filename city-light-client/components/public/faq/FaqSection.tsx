"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { localizedPath, type Messages } from "@/lib/i18n";
import { useLocale } from "@/lib/providers/locale-provider";

type FaqSectionProps = {
  /** Questions to show. Defaults to the general FAQ used on the home page. */
  content?: Messages["faq"];
};

export default function FaqSection({ content }: FaqSectionProps) {
  const { locale, messages } = useLocale();
  const faq = content ?? messages.faq;
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function toggleQuestion(index: number) {
    setOpenIndex((current) => (current === index ? null : index));
  }

  function handleTriggerKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    const total = faq.items.length;
    let nextIndex: number | null = null;

    if (event.key === "ArrowDown") {
      nextIndex = (index + 1) % total;
    } else if (event.key === "ArrowUp") {
      nextIndex = (index - 1 + total) % total;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = total - 1;
    } else if (event.key === "Escape" && openIndex === index) {
      setOpenIndex(null);
      return;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      triggerRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <section
      id="faq"
      aria-labelledby={`${baseId}-title`}
      className="scroll-mt-24 border-t border-border bg-background px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
        <div className="max-w-[520px] lg:sticky lg:top-28 lg:self-start">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold">
            {faq.eyebrow}
          </p>
          <h2
            id={`${baseId}-title`}
            className="mt-4 font-serif text-[clamp(2.1rem,4vw,3.5rem)] leading-[1.08] tracking-[-0.035em] text-foreground"
          >
            {faq.title}
          </h2>
          <p className="mt-5 text-sm leading-7 text-muted-foreground sm:text-[15px]">
            {faq.description}
          </p>
          <Link
            href={localizedPath(locale, "/contact")}
            className="group mt-7 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-text transition-colors hover:text-gold"
          >
            {faq.cta}
            <ArrowUpRight
              size={14}
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <ul aria-label={faq.listLabel} className="space-y-3">
          {faq.items.map((item, index) => {
            const isOpen = openIndex === index;
            const triggerId = `${baseId}-trigger-${index}`;
            const panelId = `${baseId}-panel-${index}`;

            return (
              <li key={item.question}>
                <div
                  className={`rounded-[6px] border bg-card transition-[border-color,box-shadow] duration-300 ${
                    isOpen
                      ? "border-gold/60 shadow-[0_18px_40px_-28px_rgba(32,54,48,0.45)]"
                      : "border-border hover:border-gold/40"
                  }`}
                >
                  <h3>
                    <button
                      ref={(node) => {
                        triggerRefs.current[index] = node;
                      }}
                      type="button"
                      id={triggerId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleQuestion(index)}
                      onKeyDown={(event) =>
                        handleTriggerKeyDown(event, index)
                      }
                      className="group flex w-full items-center justify-between gap-5 rounded-[6px] px-5 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-6 sm:py-5"
                    >
                      <span className="text-[15px] font-medium leading-6 text-foreground transition-colors group-hover:text-primary-text sm:text-base">
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ease-out ${
                          isOpen
                            ? "border-gold bg-gold text-white dark:text-gold-foreground"
                            : "border-border text-muted-foreground group-hover:border-gold/50 group-hover:text-gold"
                        }`}
                      >
                        <ChevronDown
                          size={16}
                          strokeWidth={2.2}
                          className={`transition-transform duration-300 ease-out motion-reduce:transition-none ${
                            isOpen ? "rotate-180" : "rotate-0"
                          }`}
                        />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    inert={!isOpen}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-5 text-sm leading-7 text-muted-foreground sm:px-6 sm:pb-6 sm:text-[15px]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
