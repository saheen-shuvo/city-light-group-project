import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";
import { siteUrl } from "@/lib/site-url";

const localeCodes: Record<Locale, string> = {
  en: "en_US",
  bn: "bn_BD",
};

export function localizedMetadata({
  locale,
  pathname,
  title,
  description,
}: {
  locale: Locale;
  pathname: string;
  title: string;
  description: string;
}): Metadata {
  const localizedPath = `/${locale}${pathname === "/" ? "" : pathname}`;
  const languagePath = (language: Locale) =>
    `/${language}${pathname === "/" ? "" : pathname}`;

  return {
    metadataBase: siteUrl,
    title,
    description,
    alternates: {
      canonical: localizedPath,
      languages: {
        en: languagePath("en"),
        bn: languagePath("bn"),
        "x-default": languagePath("en"),
      },
    },
    openGraph: {
      type: "website",
      siteName: "City Light Group",
      title,
      description,
      url: localizedPath,
      locale: localeCodes[locale],
      alternateLocale: localesOtherThan(locale).map((other) => localeCodes[other]),
      images: ["/images/hero-residence.jpg"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/hero-residence.jpg"],
    },
  };
}

function localesOtherThan(locale: Locale): Locale[] {
  return locale === "en" ? ["bn"] : ["en"];
}
