import Image from "next/image";
import "@/styles/shared/page-hero.css";

interface PageHeroProps {
  /** Path of a wide architectural photograph, ideally 2000px or more. */
  image: string;
  /** Leave empty when the photograph is purely decorative. */
  imageAlt?: string;
  /** CSS `object-position`, to keep the subject in frame when cropped. */
  imagePosition?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  /** Extra shade behind the text, for photographs that are bright in the middle. */
  textScrim?: boolean;
  /**
   * Keep a title of up to about 50 characters on one line from tablets up.
   * Phones still wrap it, because one line would be too small to read.
   */
  singleLineTitle?: boolean;
}

/** Full-width banner for internal pages. Renders the page's only H1. */
export default function PageHero({
  image,
  imageAlt = "",
  imagePosition = "center",
  eyebrow,
  title,
  description,
  textScrim = false,
  singleLineTitle = false,
}: PageHeroProps) {
  return (
    <section
      aria-labelledby="page-hero-title"
      className="relative isolate flex min-h-[clamp(25rem,66svh,42rem)] items-center justify-center overflow-hidden bg-[#203630] px-5 pb-16 pt-32 text-center text-white sm:px-8 sm:pb-20 sm:pt-36 lg:px-12"
    >
      <Image
        src={image}
        alt={imageAlt}
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        style={{ objectPosition: imagePosition }}
        className="-z-20 object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(15,28,25,0.62)_0%,rgba(15,28,25,0.5)_45%,rgba(15,28,25,0.82)_100%)]"
      />
      {textScrim ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(75%_70%_at_50%_50%,rgba(15,28,25,0.6)_0%,rgba(15,28,25,0.55)_55%,transparent_100%)]"
        />
      ) : null}

      <div
        className={`page-hero__content min-w-0 ${
          singleLineTitle ? "max-w-[1320px]" : "max-w-[900px]"
        }`}
      >
        {eyebrow ? (
          <p className="mb-5 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-soft">
            {eyebrow}
          </p>
        ) : null}
        <h1
          id="page-hero-title"
          className={`text-balance font-serif text-[clamp(2.4rem,6vw,4.75rem)] leading-[1.06] tracking-[-0.035em] ${
            singleLineTitle
              ? "md:whitespace-nowrap md:text-[min(4.3vw,4rem)]"
              : ""
          }`}
        >
          {title}
        </h1>
        {description ? (
          <p className="mx-auto mt-6 max-w-[580px] text-balance text-[15px] leading-7 text-white/80 sm:text-base sm:leading-8">
            {description}
          </p>
        ) : null}
      </div>
    </section>
  );
}
