import HeroCarousel from "@/components/public/home/HeroCarousel";
import HeroSearch from "@/components/public/home/HeroSearch";
import type { Messages } from "@/lib/i18n";
import type { PropertyLocation } from "@/lib/types/property.types";

export default function HeroSection({
  companyName,
  messages,
  searchMessages,
  locations,
}: {
  companyName: string;
  messages: Messages["home"]["hero"];
  searchMessages: Messages["home"]["search"];
  locations: PropertyLocation[];
}) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex min-h-[780px] h-[100svh] max-h-[1080px] items-center justify-center overflow-hidden bg-[#283b32] text-white"
    >
      {/* The design shows no headline; search engines and screen readers need one. */}
      <h1 id="hero-title" className="sr-only">
        {companyName}: {messages.titleLine1} {messages.titleLine2}
      </h1>
      <HeroCarousel />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,28,25,0.43)_0%,rgba(15,28,25,0.20)_42%,rgba(15,28,25,0.55)_100%)]" />
      <div className="absolute inset-0 bg-[#15251f]/15" />

      <div className="absolute inset-x-0 bottom-8 z-20 px-5 sm:bottom-10 sm:px-8">
        <HeroSearch messages={searchMessages} locations={locations} />
      </div>
    </section>
  );
}
