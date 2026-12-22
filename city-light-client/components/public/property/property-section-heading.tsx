import type { ReactNode } from "react";

interface PropertySectionHeadingProps {
  id?: string;
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function PropertySectionHeading({
  id,
  eyebrow,
  title,
  description,
  action,
}: PropertySectionHeadingProps) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="max-w-2xl">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary-text">
          {eyebrow}
        </p>
        <h2
          id={id}
          className="mt-2 font-serif text-2xl leading-tight text-foreground sm:text-3xl"
        >
          {title}
        </h2>
        {description ? (
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
