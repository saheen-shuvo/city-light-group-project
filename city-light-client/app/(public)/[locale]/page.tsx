import type { Metadata } from "next";
import AboutSection from "@/components/public/home/AboutSection";
import CTASection from "@/components/public/home/CTASection";
import FeaturedProperties from "@/components/public/home/FeaturedProperties";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import HeroSection from "@/components/public/home/HeroSection";
import ReviewsSection from "@/components/public/home/ReviewsSection";
import ServicesSection from "@/components/public/home/ServicesSection";
import WhyChooseUs from "@/components/public/home/WhyChooseUs";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";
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
    title: `${messages.metadata.homeTitle} | City Light Group`,
    description: messages.metadata.homeDescription,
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

  return (
    <>
      <Navbar />
      <main>
        <HeroSection
          messages={messages.home.hero}
          searchMessages={messages.home.search}
          locations={locations}
        />
        <FeaturedProperties initialData={featuredProperties} />
        <AboutSection messages={messages.home.about} locale={locale} />
        <ServicesSection messages={messages.home.services} locale={locale} />
        <ReviewsSection initialData={reviews} />
        <WhyChooseUs messages={messages.home.difference} />
        <CTASection messages={messages.home.cta} locale={locale} />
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
