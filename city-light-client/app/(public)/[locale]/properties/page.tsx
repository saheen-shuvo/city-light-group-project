import type { Metadata } from "next";
import PropertiesClient, {
  type PropertiesInitialFilters,
} from "./properties-client";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";
import {
  getPublicPropertiesForPage,
  getPublicPropertyFilterOptionsForPage,
} from "@/lib/server-property-service";
import type {
  PropertyFilterOptions,
  PropertyStatus,
  PropertyType,
  PublicPropertiesResult,
} from "@/lib/types/property.types";

type PropertiesPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const pageSize = 9;
const propertyStatuses: PropertyStatus[] = [
  "UPCOMING",
  "ONGOING",
  "COMPLETED",
];
const propertyTypes: PropertyType[] = ["RESIDENTIAL", "COMMERCIAL", "LAND"];

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parseInitialFilters(
  query: Record<string, string | string[] | undefined>,
): PropertiesInitialFilters {
  const statusValue = firstParam(query.status);
  const typeValue = firstParam(query.type);

  return {
    search: firstParam(query.search)?.trim() ?? "",
    status: propertyStatuses.includes(statusValue as PropertyStatus)
      ? (statusValue as PropertyStatus)
      : "",
    type: propertyTypes.includes(typeValue as PropertyType)
      ? (typeValue as PropertyType)
      : "",
    categorySlug: firstParam(query.categorySlug) ?? "",
    locationSlug: firstParam(query.locationSlug) ?? "",
  };
}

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

export default async function PropertiesPage({
  searchParams,
}: PropertiesPageProps) {
  const query = await searchParams;
  const initialFilters = parseInitialFilters(query);

  const [propertiesResult, filterOptionsResult] = await Promise.allSettled([
    getPublicPropertiesForPage({
      page: 1,
      limit: pageSize,
      ...(initialFilters.search && { search: initialFilters.search }),
      ...(initialFilters.type && { type: initialFilters.type }),
      ...(initialFilters.status && { status: initialFilters.status }),
      ...(initialFilters.categorySlug && {
        categorySlug: initialFilters.categorySlug,
      }),
      ...(initialFilters.locationSlug && {
        locationSlug: initialFilters.locationSlug,
      }),
    }),
    getPublicPropertyFilterOptionsForPage(),
  ]);
  const initialData: PublicPropertiesResult | undefined =
    propertiesResult.status === "fulfilled" ? propertiesResult.value : undefined;
  const filterOptions: PropertyFilterOptions | undefined =
    filterOptionsResult.status === "fulfilled"
      ? filterOptionsResult.value
      : undefined;

  return (
    <PropertiesClient
      key={JSON.stringify(initialFilters)}
      initialData={initialData}
      filterOptions={filterOptions}
      initialFilters={initialFilters}
    />
  );
}
