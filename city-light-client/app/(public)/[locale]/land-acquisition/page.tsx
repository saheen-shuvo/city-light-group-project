import type { Metadata } from "next";
import {
  BadgeCheck,
  CalendarCheck,
  Handshake,
  ShieldCheck,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import PageHero from "@/components/public/shared/PageHero";
import ScrollReveal from "@/components/public/shared/ScrollReveal";
import SectionHeading from "@/components/public/shared/SectionHeading";
import LandAcquisitionInquiryForm from "@/components/public/land-acquisition/LandAcquisitionInquiryForm";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";

// Same order as `landAcquisitionPage.benefits.items` in the message files.
const benefitIcons = [
  TrendingUp,
  UsersRound,
  BadgeCheck,
  ShieldCheck,
  CalendarCheck,
  Handshake,
];

// The shared `.reveal` entrance, shortened for this page.
const revealClassName = "reveal [animation-duration:250ms]!";

type LandAcquisitionPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: LandAcquisitionPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);

  return localizedMetadata({
    locale,
    pathname: "/land-acquisition",
    title: `${messages.metadata.landAcquisitionTitle} | ${messages.metadata.companyName}`,
    description: messages.metadata.landAcquisitionDescription,
  });
}

export default async function LandAcquisitionPage({
  params,
}: LandAcquisitionPageProps) {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);
  const text = messages.landAcquisitionPage;

  return (
    <>
      <Navbar />
      <ScrollReveal />
      <main className="min-h-screen bg-background">
        <PageHero
          textScrim
          image="/images/land-acquisition/header.webp"
          imagePosition="center 40%"
          eyebrow={text.eyebrow}
          title={text.heading}
          description={text.subtitle}
        />

        <section
          id="joint-venture-inquiry"
          aria-labelledby="joint-venture-title"
          className="scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16 lg:px-12"
        >
          <div className="mx-auto max-w-[860px]">
            <div className="text-center">
              <h2
                id="joint-venture-title"
                className="text-balance font-serif text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.12] tracking-[-0.025em] text-foreground"
              >
                {text.form.heading}
              </h2>
              <p className="mx-auto mt-3 max-w-[640px] text-sm leading-7 text-muted-foreground">
                {text.form.subtitle}
              </p>
            </div>
            <div className="mt-8 rounded-xl border border-border border-t-2 border-t-gold/60 bg-card px-5 py-6 shadow-[var(--property-card-shadow)] sm:p-9">
              <LandAcquisitionInquiryForm />
            </div>
          </div>
        </section>

        <section
          aria-labelledby="land-benefits-title"
          className="border-t border-border px-5 py-14 sm:px-8 sm:py-16 lg:px-12"
        >
          <div className="mx-auto max-w-[1180px]">
            <div className={revealClassName}>
              <SectionHeading
                id="land-benefits-title"
                eyebrow={text.benefits.eyebrow}
                title={text.benefits.heading}
                description={text.benefits.description}
                compact
              />
            </div>
            <ul
              className={`${revealClassName} mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3`}
            >
              {text.benefits.items.map((item, index) => {
                const Icon = benefitIcons[index];

                return (
                  <li
                    key={item.title}
                    className="min-w-0 border-t border-gold/35 pt-5"
                  >
                    <Icon
                      size={22}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="text-gold"
                    />
                    <h3 className="mt-3 break-words font-serif text-xl leading-snug text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {item.description}
                    </p>
                  </li>
                );
              })}
            </ul>
            <p className="mt-10 max-w-[760px] border-l-2 border-gold/50 pl-5 text-sm leading-7 text-muted-foreground">
              {text.quality}
            </p>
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
