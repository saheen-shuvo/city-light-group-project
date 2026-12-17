import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import ContactInfoCard from "@/components/public/contact/ContactInfoCard";
import ContactForm from "@/components/public/contact/ContactForm";
import ContactMap from "@/components/public/contact/ContactMap";
import "@/styles/contact/contact.css";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";

type ContactPageProps = {
  params: Promise<{ locale: string }>;
};

function delay(ms: number) {
  return { "--contact-delay": `${ms}ms` } as CSSProperties;
}

export async function generateMetadata({
  params,
}: ContactPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);

  return localizedMetadata({
    locale,
    pathname: "/contact",
    title: `${messages.metadata.contactTitle} | City Light Group`,
    description: messages.metadata.contactDescription,
  });
}

export default async function ContactPage({ params }: ContactPageProps) {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);
  const text = messages.contactPage;

  return (
    <>
      <Navbar />
      <main className="relative overflow-hidden bg-background">
        <section
          aria-labelledby="contact-title"
          className="relative px-5 pb-16 pt-32 sm:px-8 sm:pt-40 lg:px-12"
        >
          <div
            aria-hidden="true"
            className="contact-orb pointer-events-none absolute -right-32 -top-24 size-[460px] rounded-full bg-gold/[0.09] blur-3xl"
          />
          <div
            aria-hidden="true"
            className="contact-orb-late pointer-events-none absolute -left-32 top-72 size-[360px] rounded-full bg-primary/[0.07] blur-3xl"
          />

          <div className="relative mx-auto max-w-[1180px]">
            <div className="contact-enter-fade flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">
                {text.eyebrow}
              </p>
              <p className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-card px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold">
                <Sparkles size={12} aria-hidden="true" />
                {text.heroBadge}
              </p>
            </div>

            <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
              <div className="contact-enter max-w-[760px]" style={delay(80)}>
                <h1
                  id="contact-title"
                  className="max-w-[22ch] font-serif text-[clamp(2.4rem,5vw,4.2rem)] font-light leading-[1.04] tracking-[-0.035em] text-foreground"
                >
                  {text.title}
                </h1>
                <p className="mt-6 max-w-[60ch] font-serif text-[clamp(1.02rem,1.45vw,1.16rem)] leading-[1.8] text-foreground/80">
                  {text.description}
                </p>
              </div>

              <Link
                href={`/${locale}/properties`}
                className="contact-enter group inline-flex h-11 w-fit items-center gap-2 rounded-full border border-border bg-card px-5 text-xs font-semibold uppercase tracking-[0.14em] text-primary transition-colors hover:border-gold/50 hover:bg-muted"
                style={delay(160)}
              >
                {text.browseProperties}
                <ArrowUpRight
                  size={15}
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
            </div>

            <div className="mt-14 grid gap-6 lg:grid-cols-[0.86fr_1.14fr] lg:items-stretch lg:gap-8">
              <div className="contact-enter" style={delay(220)}>
                <ContactInfoCard messages={text.info} />
              </div>
              <div className="contact-enter" style={delay(320)}>
                <ContactForm />
              </div>
            </div>
          </div>
        </section>

        <ContactMap messages={text.map} />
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
