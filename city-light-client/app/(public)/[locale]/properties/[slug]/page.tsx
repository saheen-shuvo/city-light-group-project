import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PropertyDetailsClient from "./property-details-client";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { redirectWithSearchParams } from "@/lib/redirect";
import { localizedMetadata } from "@/lib/seo";
import { getPublicConstructionStatusForPage } from "@/lib/server-construction-status-service";
import {
  getPublicPropertyForPage,
  PublicPropertyApiError,
} from "@/lib/server-property-service";

type PropertyPageProps = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const getCachedProperty = cache(getPublicPropertyForPage);

async function loadProperty(slug: string) {
  try {
    return await getCachedProperty(slug);
  } catch (error) {
    if (error instanceof PublicPropertyApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }
}

/** Progress is extra detail, so a failure here must not break the page. */
async function loadConstructionStatus(slug: string) {
  try {
    return (await getPublicConstructionStatusForPage(slug)).constructionStatus;
  } catch (error) {
    console.error("Could not load construction progress:", error);
    return null;
  }
}

export async function generateMetadata({
  params,
}: PropertyPageProps): Promise<Metadata> {
  const { locale: localeParam, slug } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const [messages, property] = await Promise.all([
    getMessages(locale),
    loadProperty(slug),
  ]);
  const description =
    locale === "bn"
      ? messages.metadata.propertyDescriptionFallback
      : property.description.trim() ||
        messages.metadata.propertyDescriptionFallback;
  const title =
    locale === "bn"
      ? messages.metadata.propertyTitleFallback
      : property.title;

  return localizedMetadata({
    locale,
    pathname: `/properties/${encodeURIComponent(property.slug)}`,
    title: `${title} | ${messages.metadata.companyName}`,
    description: description.slice(0, 160),
  });
}

export default async function PropertyPage({
  params,
  searchParams,
}: PropertyPageProps) {
  const { locale: localeParam, slug } = await params;
  if (!isLocale(localeParam)) {
    notFound();
  }

  const constructionStatusPromise = loadConstructionStatus(slug);
  const property = await loadProperty(slug);
  if (property.slug !== slug) {
    const query = await searchParams;
    redirectWithSearchParams(
      `/${localeParam}/properties/${encodeURIComponent(property.slug)}`,
      query,
    );
  }

  return (
    <PropertyDetailsClient
      slug={slug}
      initialProperty={property}
      constructionStatus={await constructionStatusPromise}
    />
  );
}
