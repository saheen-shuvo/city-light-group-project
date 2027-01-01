import { MapPin, Navigation } from "lucide-react";
import type { Messages } from "@/lib/i18n";
import "@/styles/contact/contact.css";

type ContactMapMessages = Messages["contactPage"]["map"];

const mapEmbedUrl =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3649.512762920191!2d90.3766536!3d23.835919099999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x22be1597171652f%3A0xd63777b7784afabf!2sCity%20Light%20Properties%20Limited.!5e0!3m2!1sen!2sbd!4v1797503068742!5m2!1sen!2sbd";

export default function ContactMap({
  messages,
  companyName,
}: {
  messages: ContactMapMessages;
  companyName: string;
}) {
  return (
    <section
      aria-labelledby="contact-map-title"
      className="contact-reveal relative px-5 pb-20 pt-4 sm:px-8 sm:pb-24 lg:px-12"
    >
      <div className="mx-auto max-w-[1180px]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[620px]">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">
              {messages.eyebrow}
            </p>
            <h2
              id="contact-map-title"
              className="font-serif text-[clamp(1.9rem,3.4vw,2.8rem)] leading-[1.12] tracking-[-0.03em] text-foreground"
            >
              {messages.title}
            </h2>
            <p className="mt-4 max-w-[540px] text-sm leading-7 text-muted-foreground">
              {messages.description}
            </p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/35 bg-card px-4 py-2 text-[11px] font-medium text-foreground shadow-sm">
            <span className="contact-pin-pulse flex size-6 items-center justify-center rounded-full bg-gold/15 text-gold">
              <MapPin size={13} strokeWidth={1.9} aria-hidden="true" />
            </span>
            Pallabi, Dhaka 1216
          </div>
        </div>

        <div className="contact-reveal-scale mt-10">
          <div className="contact-map-frame relative aspect-[4/3] w-full overflow-hidden rounded-[6px] border border-border bg-muted shadow-[0_24px_50px_-36px_rgba(13,31,24,0.55)] sm:aspect-[16/8]">
            <iframe
              src={mapEmbedUrl}
              title={messages.iframeTitle}
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 block h-full w-full border-0"
            />
            <div className="pointer-events-none absolute left-4 top-4 hidden items-center gap-2 rounded-[6px] border border-white/50 bg-card/95 px-3 py-2 text-xs font-semibold text-foreground shadow-lg backdrop-blur sm:inline-flex">
              <Navigation size={14} className="text-gold" aria-hidden="true" />
              {companyName}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
