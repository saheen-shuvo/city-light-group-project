import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import CustomerQuote from "@/components/public/testimonials/CustomerQuote";
import EditorialSection from "@/components/public/testimonials/EditorialSection";
import ReviewMarquee from "@/components/public/testimonials/ReviewMarquee";
import { isLocale, localizedPath, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";
import { customerReviews } from "@/lib/testimonials";
import heroImage from "../../../../public/images/banner/building-2.jpg";
import "@/styles/about/about-reveal.css";
import "@/styles/testimonials/testimonials.css";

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
    title: `${messages.testimonialsPage.metaTitle} | City Light Group`,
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
      <main className="min-h-screen bg-background">
        <section className="relative isolate flex min-h-[560px] items-end overflow-hidden px-5 pb-16 pt-40 sm:min-h-[680px] sm:px-8 sm:pb-24 lg:px-12">
          <Image
            src={heroImage}
            alt=""
            fill
            priority
            placeholder="blur"
            sizes="100vw"
            className="-z-20 object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-brand-panel/65" />
          <div className="mx-auto w-full max-w-[1220px] text-primary-foreground">
            <h1 className="fade-in max-w-[760px] text-balance font-serif text-[clamp(2.3rem,4.9vw,4rem)] font-light leading-[1.06] tracking-[-0.03em]">
              {text.title}
            </h1>
            <p className="fade-in fade-in-late mt-6 max-w-[520px] text-sm leading-7 text-primary-foreground/85 sm:text-[15px]">
              {text.subtitle}
            </p>
          </div>
        </section>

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
