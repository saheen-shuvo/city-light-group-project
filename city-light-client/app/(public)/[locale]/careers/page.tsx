import type { Metadata } from "next";
import { VacancyList } from "@/components/public/careers/vacancy-list";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import PageHero from "@/components/public/shared/PageHero";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";
import { getOpenVacancies } from "@/lib/vacancies";

type CareersPageProps = {
  params: Promise<{ locale: string }>;
};

// Rebuild hourly so vacancies disappear once their deadline has passed.
export const revalidate = 3600;

export async function generateMetadata({
  params,
}: CareersPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);

  return localizedMetadata({
    locale,
    pathname: "/careers",
    title: `${messages.metadata.careersTitle} | ${messages.metadata.companyName}`,
    description: messages.metadata.careersDescription,
  });
}

export default async function CareersPage({ params }: CareersPageProps) {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const [messages, vacancies] = await Promise.all([
    getMessages(locale),
    getOpenVacancies(),
  ]);
  const text = messages.careersPage;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background">
        <PageHero
          textScrim
          singleLineTitle
          image="/images/carrer%20image.webp"
          eyebrow={messages.navigation.careers}
          title={text.title}
          description={text.description}
        />

        <div className="mx-auto max-w-[1248px] px-5 pb-24 pt-12 sm:px-8 sm:pb-28 sm:pt-16 lg:px-12">
          <VacancyList
            vacancies={vacancies}
            locale={locale}
            messages={text}
            applyEmail={messages.contactPage.info.email}
          />
        </div>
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
