import type { Metadata } from "next";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import { isLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/messages";
import { localizedMetadata } from "@/lib/seo";

type ConstructionStatusPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: ConstructionStatusPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);

  return localizedMetadata({
    locale,
    pathname: "/construction-status",
    title: `${messages.metadata.constructionStatusTitle} | City Light Group`,
    description: messages.metadata.constructionStatusDescription,
  });
}

export default async function ConstructionStatusPage({
  params,
}: ConstructionStatusPageProps) {
  const { locale: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const messages = await getMessages(locale);
  const text = messages.constructionStatusPage;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background">
        <section
          aria-labelledby="construction-status-title"
          className="px-5 pb-20 pt-32 sm:px-8 sm:pb-24 sm:pt-40 lg:px-12"
        >
          <div className="mx-auto max-w-[1180px]">
            <div className="max-w-[760px]">
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-gold">
                {text.eyebrow}
              </p>
              <h1
                id="construction-status-title"
                className="font-serif text-[clamp(2.5rem,5vw,4.2rem)] font-light leading-[1.04] tracking-[-0.035em] text-foreground"
              >
                {text.heading}
              </h1>
              <p className="mt-6 max-w-[60ch] font-serif text-[clamp(1.02rem,1.45vw,1.16rem)] leading-[1.8] text-foreground/80">
                {text.subtitle}
              </p>
            </div>

            <div className="mt-14 rounded-[3px] border border-border bg-card px-6 py-8 shadow-[0_26px_70px_-38px_rgba(13,31,24,0.55)] sm:px-10 sm:py-10">
              <p className="max-w-[70ch] text-sm leading-7 text-muted-foreground sm:text-[15px]">
                {text.content}
              </p>
            </div>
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
