import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getPublicPropertiesForPage } from "@/lib/server-property-service";
import { siteUrl } from "@/lib/site-url";
import { locales } from "@/lib/i18n";
import type { Property } from "@/lib/types/property.types";

const pageSize = 100;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const propertiesBySlug = new Map<string, Property>();
  let page = 1;
  let totalPages = 1;

  do {
    const result = await getPublicPropertiesForPage({ page, limit: pageSize });
    const { limit, total } = result.meta;
    const reportedTotalPages = result.meta.totalPages;
    if (
      result.meta.page !== page ||
      limit !== pageSize ||
      !Number.isInteger(total) ||
      total < 0 ||
      !Number.isInteger(reportedTotalPages) ||
      reportedTotalPages !== Math.ceil(total / limit)
    ) {
      throw new Error(
        `Public property API returned invalid pagination metadata for sitemap page ${page}.`,
      );
    }

    for (const property of result.properties) {
      if (property.isPublished && !propertiesBySlug.has(property.slug)) {
        propertiesBySlug.set(property.slug, property);
      }
    }
    totalPages = reportedTotalPages;
    page += 1;
  } while (page <= totalPages);

  const publicPaths = [
    { path: "/", lastModified: new Date() },
    { path: "/about", lastModified: new Date() },
    { path: "/properties", lastModified: new Date() },
    { path: "/construction-status", lastModified: new Date() },
    { path: "/land-acquisition", lastModified: new Date() },
    { path: "/testimonials", lastModified: new Date() },
    { path: "/nrb", lastModified: new Date() },
    { path: "/careers", lastModified: new Date() },
    { path: "/contact", lastModified: new Date() },
    ...[...propertiesBySlug.values()].flatMap((property) => [
      {
        path: `/properties/${encodeURIComponent(property.slug)}`,
        lastModified: new Date(property.updatedAt),
      },
      {
        path: `/construction-status/${encodeURIComponent(property.slug)}`,
        lastModified: new Date(property.updatedAt),
      },
    ]),
  ];

  const entries = publicPaths.flatMap(({ path, lastModified }) =>
    locales.map((locale) => {
      const localizedPath = `/${locale}${path === "/" ? "" : path}`;

      return {
        url: new URL(localizedPath, siteUrl).toString(),
        lastModified,
        alternates: {
          languages: {
            en: new URL(
              `/en${path === "/" ? "" : path}`,
              siteUrl,
            ).toString(),
            bn: new URL(
              `/bn${path === "/" ? "" : path}`,
              siteUrl,
            ).toString(),
            "x-default": new URL(
              `/en${path === "/" ? "" : path}`,
              siteUrl,
            ).toString(),
          },
        },
      };
    }),
  );

  return [...new Map(entries.map((entry) => [entry.url, entry])).values()];
}
