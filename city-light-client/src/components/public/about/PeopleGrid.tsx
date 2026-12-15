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

/** Clean profile tile: photograph, name, position, contact number. */
function EmployeeCard({
  employee,
  messages,
}: {
  employee: Employee;
  messages: PeopleMessages;
}) {
  const phoneHref = employee.phone
    ? `tel:${employee.phone.replace(/[^\d+]/g, "")}`
    : null;

  return (
    <article
      className="group flex w-full min-w-0 flex-col overflow-hidden rounded-[3px] border border-border bg-card transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-gold/60 hover:shadow-[0_22px_44px_-30px_rgba(13,31,24,0.45)] focus-within:border-gold/60 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      {/* Portrait-first: the tiles are vertical, so 3:4 photographs fit exactly */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-warm-surface">
        {employee.image ? (
          <Image
            src={employee.image}
            alt={`${employee.name}, ${employee.designation}`}
            fill
            sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 20vw"
            className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div
            aria-hidden="true"
            className="relative flex h-full w-full items-center justify-center bg-warm-surface"
          >
            <span className="absolute inset-3 rounded-[2px] border border-gold/25" />
            <span className="font-serif text-[42px] leading-none tracking-[0.04em] text-foreground/20">
              {initialsOf(employee.name)}
            </span>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col border-t border-border p-4 sm:p-5">
        <h3 className="font-serif text-[17px] leading-snug text-foreground">
          {employee.name}
        </h3>
        <p className="mt-1 text-[9px] font-semibold uppercase leading-4 tracking-[0.2em] text-gold">
          {employee.designation}
        </p>

        {employee.phone && phoneHref ? (
          <a
            href={phoneHref}
            className="mt-3 inline-flex items-center gap-1.5 text-xs text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Phone size={12} strokeWidth={1.9} aria-hidden="true" />
            <span className="sr-only">{messages.phoneLabel}: </span>
            {employee.phone}
          </a>
        ) : (
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Phone size={12} strokeWidth={1.9} aria-hidden="true" />
            {messages.phoneOnRequest}
          </p>
        )}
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
      className="scroll-mt-24 bg-background px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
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
          {visible.map((employee) => (
            <li key={employee.id} className="reveal flex min-w-0">
              <EmployeeCard employee={employee} messages={text} />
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
