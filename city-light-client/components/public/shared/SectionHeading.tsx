interface SectionHeadingProps {
  /** Heading id, for sections that use `aria-labelledby`. */
  id?: string;
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  light?: boolean;
  /** Smaller title on a wider measure, for shorter sections. */
  compact?: boolean;
}

export default function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = "left",
  light = false,
  compact = false,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={`${centered ? "mx-auto text-center" : ""} ${
        compact ? "max-w-[760px]" : "max-w-[670px]"
      }`}
    >
      <p
        className={`mb-4 text-[10px] font-semibold uppercase tracking-[0.25em] ${
          light ? "text-gold-soft" : "text-gold"
        }`}
      >
        {eyebrow}
      </p>
      <h2
        id={id}
        className={`font-serif leading-[1.08] tracking-[-0.035em] ${
          compact
            ? "text-balance text-[clamp(2rem,3.4vw,3rem)]"
            : "text-[clamp(2.3rem,4.4vw,4rem)]"
        } ${
          light ? "text-white" : "text-foreground"
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-5 max-w-[540px] text-sm leading-7 sm:text-[15px] ${
            centered ? "mx-auto" : ""
          } ${light ? "text-white/70" : "text-muted-foreground"}`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
