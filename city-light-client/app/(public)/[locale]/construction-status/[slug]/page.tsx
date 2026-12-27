import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ConstructionStatusDetail from "@/components/public/construction-status/construction-status-detail";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import {
  constructionProjects,
  getConstructionProject,
} from "@/data/construction-status";
import { isLocale, locales, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";

type ConstructionStatusDetailPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    constructionProjects.map((project) => ({
      locale,
      slug: project.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: ConstructionStatusDetailPageProps): Promise<Metadata> {
  const { locale: localeParam, slug } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);
  const project = getConstructionProject(slug);
  const text = messages.constructionStatusPage;

  return localizedMetadata({
    locale,
    pathname: `/construction-status/${encodeURIComponent(project?.slug ?? slug)}`,
    title: `${project?.title ?? text.heading} | City Light Group`,
    description: `${project?.title ?? text.heading} — ${text.subtitle}`,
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
  const project = getConstructionProject(slug);

  if (!project) {
    notFound();
  }

  const messages = await getMessages(locale);

  return (
    <>
      <Navbar />
      <ConstructionStatusDetail
        project={project}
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
