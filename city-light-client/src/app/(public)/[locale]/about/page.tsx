import type { Metadata } from "next";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import CompanyIntroduction from "@/components/public/about/CompanyIntroduction";
import ChairmanSpotlight from "@/components/public/about/ChairmanSpotlight";
import LeadershipStack from "@/components/public/about/LeadershipStack";
import CompanyHighlights from "@/components/public/about/CompanyHighlights";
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
      <main className="min-h-screen bg-background">
        <CompanyIntroduction messages={messages.aboutPage} />
        <ChairmanSpotlight messages={messages.aboutPage.chairman} />
        <LeadershipStack messages={messages.aboutPage.leadership} />
        <CompanyHighlights messages={messages.aboutPage.highlights} />
        <PeopleGrid />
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
