import bnMessages from "@/messages/bn.json";
import enMessages from "@/messages/en.json";
import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";
import { siteUrl } from "@/lib/site-url";

const localeCodes: Record<Locale, string> = {
  en: "en_US",
  bn: "bn_BD",
};

/** The picture shown when a page is shared. JPEG, as some scrapers skip WebP. */
const socialImage = {
  url: "/images/hero-residence.jpg",
  width: 1600,
  height: 1342,
};

const siteNames = {
  en: enMessages.metadata.companyName,
  bn: bnMessages.metadata.companyName,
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
      siteName: siteNames[locale],
      title,
      description,
      url: localizedPath,
      locale: localeCodes[locale],
      alternateLocale: localesOtherThan(locale).map((other) => localeCodes[other]),
      images: [{ ...socialImage, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ ...socialImage, alt: title }],
    },
  };
}

function localesOtherThan(locale: Locale): Locale[] {
  return locale === "en" ? ["bn"] : ["en"];
}
