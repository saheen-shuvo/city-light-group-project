import type { Metadata } from "next";
import FaqSection from "@/components/public/faq/FaqSection";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import {
  NrbChecklist,
  NrbIntro,
  NrbProjects,
  NrbSteps,
} from "@/components/public/nrb/nrb-sections";
import PageHero from "@/components/public/shared/PageHero";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";
import { getPublicPropertiesForPage } from "@/lib/server-property-service";

type NrbPageProps = {
  params: Promise<{ locale: string }>;
};

/** Projects are one section of the page, so a failure must not break the rest. */
async function loadProperties() {
  try {
    return (await getPublicPropertiesForPage({ type: "RESIDENTIAL", limit: 3 }))
      .properties;
  } catch (error) {
    console.error("Could not load projects for the NRB page:", error);
    return [];
  }
}

export async function generateMetadata({
  params,
}: NrbPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);

  return localizedMetadata({
    locale,
    pathname: "/nrb",
    title: `${messages.metadata.nrbTitle} | ${messages.metadata.companyName}`,
    description: messages.metadata.nrbDescription,
  });
}

export default async function NrbPage({ params }: NrbPageProps) {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const [messages, properties] = await Promise.all([
    getMessages(locale),
    loadProperties(),
  ]);
  const text = messages.nrbPage;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background">
        <PageHero
          textScrim
          singleLineTitle
          image="/images/property-skyline-apartment.webp"
          eyebrow={text.eyebrow}
          title={text.title}
          description={text.description}
        />
        <NrbIntro text={text} locale={locale} />
        <NrbProjects
          text={text.projects}
          locale={locale}
          properties={properties}
        />
        <NrbSteps text={text.steps} locale={locale} />
        <NrbChecklist text={text.checklist} />
        <FaqSection content={text.faq} />
      </main>
      <Footer
        locale={locale}
        messages={messages.footer}
        homeLabel={messages.navigation.homeLabel}
      />
      <FloatingContactButtons />
    </>
  );
}
