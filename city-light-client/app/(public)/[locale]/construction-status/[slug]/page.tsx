import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ConstructionStatusDetail from "@/components/public/construction-status/construction-status-detail";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";
import {
  getPublicConstructionStatusForPage,
  PublicConstructionStatusApiError,
} from "@/lib/server-construction-status-service";

type ConstructionStatusDetailPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

const getCachedConstructionStatus = cache(getPublicConstructionStatusForPage);

async function loadConstructionStatus(slug: string) {
  try {
    return await getCachedConstructionStatus(slug);
  } catch (error) {
    if (
      error instanceof PublicConstructionStatusApiError &&
      error.status === 404
    ) {
      notFound();
    }

    throw error;
  }
}

export async function generateMetadata({
  params,
}: ConstructionStatusDetailPageProps): Promise<Metadata> {
  const { locale: localeParam, slug } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);
  const text = messages.constructionStatusPage;
  const item = await getCachedConstructionStatus(slug).catch(() => null);
  const property = item?.property;

  return localizedMetadata({
    locale,
    pathname: `/construction-status/${encodeURIComponent(property?.slug ?? slug)}`,
    title: `${property?.title ?? text.heading} | ${messages.metadata.companyName}`,
    description: property
      ? `${property.title} — ${text.subtitle}`
      : text.subtitle,
  });
}

export default async function ConstructionStatusDetailPage({
  params,
}: ConstructionStatusDetailPageProps) {
  const { locale: localeParam, slug } = await params;

  if (!isLocale(localeParam)) {
    notFound();
  }

  const locale = localeParam;
  const { property, constructionStatus } =
    await loadConstructionStatus(slug);
  const messages = await getMessages(locale);

  return (
    <>
      <Navbar />
      <ConstructionStatusDetail
        property={property}
        constructionStatus={constructionStatus}
        locale={locale}
        messages={messages}
      />
      <Footer
        locale={locale}
        messages={messages.footer}
        homeLabel={messages.navigation.homeLabel}
      />
      <FloatingContactButtons />
    </>
  );
}
