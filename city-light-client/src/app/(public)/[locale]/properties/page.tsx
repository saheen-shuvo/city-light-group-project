import type { Metadata } from "next";
import PropertiesClient from "./properties-client";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";
import { getPublicPropertiesForPage } from "@/services/server-property-service";
import type { PublicPropertiesResult } from "@/types/property.types";

type PropertiesPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PropertiesPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);

  return localizedMetadata({
    locale,
    pathname: "/properties",
    title: `${messages.metadata.propertiesTitle} | City Light Group`,
    description: messages.metadata.propertiesDescription,
  });
}

export default async function PropertiesPage() {
  const initialData: PublicPropertiesResult = await getPublicPropertiesForPage({
    page: 1,
    limit: 9,
  });

  return <PropertiesClient initialData={initialData} />;
}
