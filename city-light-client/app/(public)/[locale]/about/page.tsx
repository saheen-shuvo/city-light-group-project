import type { Metadata } from "next";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import ScrollReveal from "@/components/public/shared/ScrollReveal";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import PageHero from "@/components/public/shared/PageHero";
import CompanyIntroduction from "@/components/public/about/CompanyIntroduction";
import LeadershipStack from "@/components/public/about/LeadershipStack";
import CompanyJourney from "@/components/public/about/CompanyJourney";
import CompanyPurpose from "@/components/public/about/CompanyPurpose";
import PeopleGrid from "@/components/public/about/PeopleGrid";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";

type AboutPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: AboutPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);

  return localizedMetadata({
    locale,
    pathname: "/about",
    title: `${messages.aboutPage.title} | City Light Group`,
    description: messages.aboutPage.overview[0],
  });
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);

  return (
    <>
      <Navbar />
      <ScrollReveal />
      <main className="min-h-screen bg-background">
        <PageHero
          image="/images/banner/building-4.webp"
          eyebrow={messages.aboutPage.established}
          title={messages.aboutPage.title}
          description={messages.aboutPage.hero.description}
        />
        <CompanyIntroduction messages={messages.aboutPage} />
        <CompanyJourney messages={messages.aboutPage} locale={locale} />
        <CompanyPurpose messages={messages.aboutPage} />
        <LeadershipStack messages={messages.aboutPage.leadership} />
        <PeopleGrid messages={messages.aboutPage.people} />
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
