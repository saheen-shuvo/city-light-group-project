import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import ScrollReveal from "@/components/public/shared/ScrollReveal";
import PageHero from "@/components/public/shared/PageHero";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import CustomerQuote from "@/components/public/testimonials/CustomerQuote";
import EditorialSection from "@/components/public/testimonials/EditorialSection";
import ReviewMarquee from "@/components/public/testimonials/ReviewMarquee";
import { isLocale, localizedPath, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";
import { customerReviews } from "@/lib/testimonials";

type TestimonialsPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: TestimonialsPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);

  return localizedMetadata({
    locale,
    pathname: "/testimonials",
    title: `${messages.testimonialsPage.metaTitle} | ${messages.metadata.companyName}`,
    description: messages.testimonialsPage.subtitle,
  });
}

export default async function TestimonialsPage({
  params,
}: TestimonialsPageProps) {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);
  const text = messages.testimonialsPage;
  const story = (id: string) =>
    customerReviews.find((review) => review.id === id)!;
  const featured = story("fahim");
  const experience = story("hassan");

  return (
    <>
      <Navbar />
      <ScrollReveal />
      <main className="min-h-screen bg-background">
        <PageHero
          image="/images/testimonials/testimonial%20paeg%20bg%20%20image.webp"
          eyebrow={messages.aboutPage.established}
          title={text.title}
          description={text.subtitle}
        />

        <EditorialSection
          id="featured-title"
          eyebrow={text.featured.eyebrow}
          title={text.featured.title}
          image={featured.image}
          imageAlt={featured.name}
          imageSide="left"
        >
          <p className="mt-5 text-sm leading-7 text-muted-foreground sm:text-[15px]">
            {text.featured.description}
          </p>
          <CustomerQuote
            testimonial={featured}
            locale={locale}
            ratingLabel={text.ratingLabel}
          />
        </EditorialSection>

        <EditorialSection
          id="why-title"
          eyebrow={text.why.eyebrow}
          title={text.why.title}
          image="/images/testimonials/project.webp"
          imageAlt={text.why.imageAlt}
          imageSide="right"
          tinted
        >
          <p className="mt-5 text-sm leading-7 text-muted-foreground sm:text-[15px]">
            {messages.home.about.description}
          </p>
          <ul className="mt-8 divide-y divide-border border-y border-border">
            {messages.home.about.commitments.map((commitment) => (
              <li
                key={commitment}
                className="flex items-center gap-3 py-4 text-sm text-foreground"
              >
                <Check
                  size={16}
                  className="shrink-0 text-gold"
                  aria-hidden="true"
                />
                {commitment}
              </li>
            ))}
          </ul>
        </EditorialSection>

        <EditorialSection
          id="experience-title"
          eyebrow={text.experience.eyebrow}
          title={text.experience.title}
          image={experience.image}
          imageAlt={experience.name}
          imageSide="left"
        >
          <p className="mt-5 text-sm leading-7 text-muted-foreground sm:text-[15px]">
            {messages.aboutPage.overview[3]}
          </p>
          <CustomerQuote
            testimonial={experience}
            locale={locale}
            ratingLabel={text.ratingLabel}
          />
        </EditorialSection>

        <section
          aria-labelledby="reviews-title"
          className="overflow-hidden border-y border-border py-24 sm:py-32"
        >
          <h2
            id="reviews-title"
            className="reveal mx-auto mb-14 max-w-[720px] px-5 text-center font-serif text-[clamp(2.3rem,4.4vw,4rem)] leading-[1.08] tracking-[-0.035em] text-foreground"
          >
            {text.moreTitle}
          </h2>
          <ReviewMarquee
            reviews={customerReviews}
            locale={locale}
            label={text.moreTitle}
            ratingLabel={text.ratingLabel}
          />
        </section>

        <section className="px-5 py-28 text-center sm:py-40">
          <div className="reveal mx-auto max-w-[760px]">
            <h2 className="font-serif text-[clamp(2.25rem,4.5vw,4rem)] leading-[1.08] tracking-[-0.035em] text-foreground">
              {text.cta.title}
            </h2>
            <Link
              href={localizedPath(locale, "/properties")}
              className="group mt-10 inline-flex items-center gap-3 rounded-full bg-primary px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors duration-300 hover:bg-primary-hover"
            >
              {text.cta.button}
              <ArrowRight
                size={15}
                className="transition-transform duration-300 group-hover:translate-x-1.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </section>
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
