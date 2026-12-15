"use client";

import { useState } from "react";
import Image from "next/image";
import { Phone } from "lucide-react";
import SectionHeading from "@/components/public/shared/SectionHeading";
import { employees, type Employee } from "@/config/people";
import type { Messages } from "@/lib/i18n";
import { useLocale } from "@/providers/locale-provider";
import "./about-reveal.css";

const pageSize = 10;

type PeopleMessages = Messages["aboutPage"]["people"];

function initialsOf(name: string) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return initials || "—";
}

/**
 * Editorial portrait tile: the photograph fills the card and the caption sits
 * on a dark band at the bottom, so photo and placeholder tiles read as one
 * family. Nothing here depends on a library.
 */
function EmployeeCard({
  employee,
  index,
  messages,
}: {
  employee: Employee;
  index: number;
  messages: PeopleMessages;
}) {
  const phoneHref = employee.phone
    ? `tel:${employee.phone.replace(/[^\d+]/g, "")}`
    : null;

  return (
    <article
      className="group relative flex w-full min-w-0 overflow-hidden rounded-[3px] border border-border bg-muted transition-[transform,border-color,box-shadow] duration-500 ease-out hover:-translate-y-1.5 hover:border-gold/60 hover:shadow-[0_26px_48px_-28px_rgba(13,31,24,0.6)] focus-within:border-gold/60 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div
        className={`relative w-full overflow-hidden ${
          employee.feature ? "aspect-[16/10]" : "aspect-[3/4]"
        }`}
      >
        {employee.image ? (
          <Image
            src={employee.image}
            alt={`${employee.name}, ${employee.designation}`}
            fill
            sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 20vw"
            className="object-cover object-top transition-transform duration-[900ms] ease-out group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div
            aria-hidden="true"
            className="relative flex h-full w-full items-center justify-center bg-warm-surface"
          >
            <span className="absolute inset-3 rounded-[2px] border border-gold/25" />
            <span className="font-serif text-[44px] leading-none tracking-[0.04em] text-foreground/25">
              {initialsOf(employee.name)}
            </span>
          </div>
        )}

        {/* Caption band */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[64%] bg-gradient-to-t from-brand-panel/95 via-brand-panel/75 to-transparent"
        />

        <span
          aria-hidden="true"
          className="absolute left-3 top-3 rounded-full bg-brand-panel/55 px-2 py-1 font-serif text-[9px] leading-none tracking-[0.16em] text-white/85 backdrop-blur-sm"
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
          <p className="text-[9px] font-semibold uppercase leading-4 tracking-[0.2em] text-gold-soft">
            {employee.designation}
          </p>
          <h3 className="mt-1.5 font-serif text-[17px] leading-snug text-white">
            {employee.name}
          </h3>
          {employee.department ? (
            <p className="mt-1 text-[11px] leading-5 text-white/70">
              <span className="sr-only">{messages.departmentLabel}: </span>
              {employee.department}
            </p>
          ) : null}

          {employee.phone && phoneHref ? (
            <a
              href={phoneHref}
              className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-white/85 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-soft"
            >
              <Phone size={11} strokeWidth={1.9} aria-hidden="true" />
              <span className="sr-only">{messages.phoneLabel}: </span>
              {employee.phone}
            </a>
          ) : null}
        </div>

        {/* Gold hairline that draws in on hover */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
        />
      </div>
    </article>
  );
}

export default function PeopleGrid() {
  const { messages } = useLocale();
  const text = messages.aboutPage.people;
  const [visibleCount, setVisibleCount] = useState(pageSize);

  const visible = employees.slice(0, visibleCount);
  const remaining = Math.max(employees.length - visibleCount, 0);

  return (
    <section
      id="people"
      aria-label={text.title}
      className="scroll-mt-24 bg-card px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto max-w-[1180px]">
        <div className="reveal flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow={text.eyebrow}
            title={text.title}
            description={text.description}
          />
          <p
            aria-hidden="true"
            className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground"
          >
            {visible.length} / {employees.length}
          </p>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
          {visible.map((employee, index) => (
            <li
              key={employee.id}
              className={`reveal flex min-w-0 ${
                employee.feature ? "col-span-2" : ""
              }`}
            >
              <EmployeeCard employee={employee} index={index} messages={text} />
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-col items-center gap-3">
          {remaining > 0 ? (
            <>
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + pageSize)}
                className="inline-flex items-center justify-center rounded-full border border-primary/25 px-7 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
              >
                {text.loadMore}
              </button>
              <p aria-live="polite" className="text-[11px] text-muted-foreground">
                {text.remaining.replaceAll("{count}", String(remaining))}
              </p>
            </>
          ) : (
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {text.allShown}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
