import Image from "next/image";
import SectionHeading from "@/components/public/shared/SectionHeading";
import {
  employeeDepartments,
  type Employee,
  type DepartmentId,
} from "@/lib/people";
import type { Messages } from "@/lib/i18n";
import "@/styles/about/about-reveal.css";

type PeopleMessages = Messages["aboutPage"]["people"];

function EmployeeCard({
  employee,
  messages,
}: {
  employee: Employee;
  messages: PeopleMessages;
}) {
  return (
    <article className="group flex w-full min-w-0 flex-col items-center rounded-[14px] border border-border/80 bg-card px-3 py-5 text-center shadow-[0_10px_30px_-24px_rgba(13,31,24,0.55)] transition-[border-color,box-shadow] duration-300 hover:border-gold/50 hover:shadow-[0_18px_36px_-26px_rgba(13,31,24,0.55)] sm:px-4 sm:py-6">
      <div className="relative h-[82px] w-[82px] shrink-0 overflow-hidden rounded-full border-2 border-gold/25 bg-warm-surface shadow-[0_8px_24px_-18px_rgba(13,31,24,0.8)] sm:h-[92px] sm:w-[92px]">
        {employee.image ? (
          <Image
            src={employee.image}
            alt={messages.portraitAlt.replace("{name}", employee.name)}
            width={92}
            height={92}
            sizes="92px"
            loading="lazy"
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div aria-hidden="true" className="flex h-full w-full items-center justify-center">
            <span className="font-serif text-[28px] text-foreground/25">
              {employee.name.charAt(0)}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 min-w-0">
        <h3 className="font-serif text-[16px] leading-snug text-foreground sm:text-[17px]">
          {employee.name}
        </h3>
        <p className="mt-1 text-[10px] font-semibold uppercase leading-4 tracking-[0.12em] text-gold">
          {employee.designation ?? messages.positionPending}
        </p>
        <p className="mt-2 text-[10px] leading-4 text-muted-foreground">
          {messages.employeeIdLabel}:{" "}
          <span className="font-medium text-foreground/70">
            {employee.employeeId ?? messages.employeeIdPending}
          </span>
        </p>
      </div>
    </article>
  );
}

function DepartmentSection({
  department,
  messages,
}: {
  department: { id: DepartmentId; employees: Employee[] };
  messages: PeopleMessages;
}) {
  const departmentText = messages.departments[department.id];

  return (
    <section aria-labelledby={`department-${department.id}`} className="reveal">
      <div className="flex flex-col gap-2 border-b border-border/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3
            id={`department-${department.id}`}
            className="font-serif text-[26px] leading-tight text-foreground sm:text-[30px]"
          >
            {departmentText.title}
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            {departmentText.description}
          </p>
        </div>
        <p className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">
          {department.employees.length} {messages.colleagueLabel}
        </p>
      </div>

      <ul className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 lg:gap-5 xl:grid-cols-6">
        {department.employees.map((employee) => (
          <li key={employee.id} className="flex min-w-0">
            <EmployeeCard employee={employee} messages={messages} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function PeopleGrid({ messages }: { messages: PeopleMessages }) {
  return (
    <section
      id="people"
      aria-label={messages.title}
      className="scroll-mt-24 bg-background px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto max-w-[1180px]">
        <div className="reveal">
          <SectionHeading
            eyebrow={messages.eyebrow}
            title={messages.title}
            description={messages.description}
          />
          <p className="mt-4 text-[11px] leading-5 text-muted-foreground">
            {messages.departmentAssignmentPending}
          </p>
        </div>

        <div className="mt-14 space-y-16 sm:mt-16 sm:space-y-20">
          {employeeDepartments.map((department) => (
            <DepartmentSection
              key={department.id}
              department={department}
              messages={messages}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
