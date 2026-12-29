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
        className="font-serif text-2xl leading-tight text-foreground"
      >
        {title}
      </h2>
      {action}
    </div>
  );
}

export const sectionActionClassName =
  "inline-flex items-center gap-1.5 text-sm font-medium text-primary-text underline-offset-4 hover:underline";
