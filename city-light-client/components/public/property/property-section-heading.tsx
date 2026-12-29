import type { ReactNode } from "react";

interface PropertySectionHeadingProps {
  id: string;
  title: string;
  /** Link shown beside the title. */
  action?: ReactNode;
}

export function PropertySectionHeading({
  id,
  title,
  action,
}: PropertySectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
      <h2
        id={id}
        className="font-serif text-3xl leading-tight text-foreground"
      >
        {title}
      </h2>
      {action}
    </div>
  );
}

/** Sidebar card title, underlined by a rule with a short gold accent. */
export function PropertyCardHeading({
  id,
  title,
}: Pick<PropertySectionHeadingProps, "id" | "title">) {
  return (
    <h2
      id={id}
      className="relative border-b border-border pb-4 font-serif text-2xl leading-tight text-foreground after:absolute after:-bottom-px after:left-0 after:h-0.5 after:w-14 after:bg-gold"
    >
      {title}
    </h2>
  );
}

export const sectionActionClassName =
  "inline-flex items-center gap-1.5 text-sm font-medium text-primary-text underline-offset-4 hover:underline";
