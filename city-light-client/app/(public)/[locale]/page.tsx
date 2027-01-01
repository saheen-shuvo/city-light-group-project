import type { Metadata } from "next";
import AboutSection from "@/components/public/home/AboutSection";
import CTASection from "@/components/public/home/CTASection";
import FeaturedProperties from "@/components/public/home/FeaturedProperties";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import HeroSection from "@/components/public/home/HeroSection";
import ReviewsSection from "@/components/public/home/ReviewsSection";
import FaqSection from "@/components/public/faq/FaqSection";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site.config";
import { siteUrl } from "@/lib/site-url";
import {
  getPublicPropertiesForPage,
  getPublicPropertyFilterOptionsForPage,
  PublicPropertyApiError,
} from "@/lib/server-property-service";
import {
  getPublicReviewsForPage,
  PublicReviewApiError,
} from "@/lib/server-review-service";
import type {
  PropertyLocation,
  PublicPropertiesResult,
} from "@/lib/types/property.types";
import type { PublicReviewsResult } from "@/lib/types/review.types";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: HomePageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);

  return localizedMetadata({
    locale,
    pathname: "/",
    title: `${messages.metadata.siteTitle}`,
    description: messages.metadata.siteDescription,
  });
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);
  let featuredProperties: PublicPropertiesResult | undefined;
  let reviews: PublicReviewsResult | undefined;
  let locations: PropertyLocation[] = [];

  try {
    featuredProperties = await getPublicPropertiesForPage({
      isFeatured: true,
      limit: 3,
    });
  } catch (error) {
    if (!(error instanceof PublicPropertyApiError)) {
      throw error;
    }
  }

  try {
    const filterOptions = await getPublicPropertyFilterOptionsForPage();
    locations = filterOptions.locations;
  } catch (error) {
    if (!(error instanceof PublicPropertyApiError)) {
      throw error;
    }
  }

  try {
    reviews = await getPublicReviewsForPage({ limit: 12 });
  } catch (error) {
    if (!(error instanceof PublicReviewApiError)) {
      throw error;
    }
  }

  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: messages.metadata.companyName,
    url: new URL(`/${locale}`, siteUrl).toString(),
    logo: new URL("/images/logo/logo.png", siteUrl).toString(),
    telephone: siteConfig.contact.phone,
    email: siteConfig.contact.email,
    sameAs: Object.values(siteConfig.social).filter(Boolean),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organization).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />
      <main>
        <HeroSection
          companyName={messages.metadata.companyName}
          messages={messages.home.hero}
          searchMessages={messages.home.search}
          locations={locations}
        />
        <FeaturedProperties initialData={featuredProperties} />
        <AboutSection messages={messages.home.about} locale={locale} />
        <ReviewsSection initialData={reviews} />
        <CTASection messages={messages.home.cta} locale={locale} />
        <FaqSection />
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
