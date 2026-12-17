import {
  ArrowUpRight,
  Building2,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import type { Messages } from "@/lib/i18n";
import "@/styles/contact/contact.css";

type ContactInfoMessages = Messages["contactPage"]["info"];

const directionsUrl =
  "https://www.google.com/maps/search/?api=1&query=City+Light+Properties+Limited,+Pallabi,+Dhaka";

export default function ContactInfoCard({
  messages,
}: {
  messages: ContactInfoMessages;
}) {
  return (
    <aside
      aria-labelledby="contact-info-title"
      className="contact-card relative flex h-full flex-col overflow-hidden rounded-[6px] bg-brand-panel p-7 text-white shadow-[0_30px_60px_-40px_rgba(13,31,24,0.8)] sm:p-9"
    >
      <div
        aria-hidden="true"
        className="contact-orb pointer-events-none absolute -right-20 -top-24 size-56 rounded-full bg-gold-soft/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="contact-orb-late pointer-events-none absolute -bottom-24 -left-16 size-52 rounded-full bg-primary/50 blur-3xl"
      />

      <div className="relative flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-soft">
            {messages.cardLabel}
          </p>
          <span className="contact-pin-pulse flex size-11 items-center justify-center rounded-full border border-gold-soft/40 bg-white/5 text-gold-soft">
            <MapPin size={19} strokeWidth={1.7} aria-hidden="true" />
          </span>
        </div>

        <div className="contact-hero-rule mt-5 h-px w-full bg-gradient-to-r from-gold-soft/70 via-white/15 to-transparent" />

        <div className="mt-6 flex items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.08] text-gold-soft">
            <Building2 size={17} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-soft">
              {messages.officeLabel}
            </p>
            <h2
              id="contact-info-title"
              className="mt-1 font-serif text-2xl leading-snug text-white"
            >
              {messages.officeName}
            </h2>
          </div>
        </div>

        <address className="mt-8 space-y-6 not-italic">
          <div className="contact-info-row rounded-[6px] border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-soft">
              <MapPin size={14} strokeWidth={1.8} aria-hidden="true" />
              {messages.addressLabel}
            </div>
            <p className="mt-2 text-sm leading-7 text-white/80">
              {messages.address}
            </p>
          </div>

          <div className="contact-info-row rounded-[6px] border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-soft">
              <Mail size={14} strokeWidth={1.8} aria-hidden="true" />
              {messages.emailLabel}
            </div>
            <a
              href={`mailto:${messages.email}`}
              className="mt-2 inline-flex break-all text-sm leading-6 text-white/85 underline-offset-4 transition-colors hover:text-gold-soft hover:underline"
            >
              {messages.email}
            </a>
          </div>

          <div className="contact-info-row rounded-[6px] border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-soft">
              <Phone size={14} strokeWidth={1.8} aria-hidden="true" />
              {messages.phoneLabel}
            </div>
            <ul className="mt-2 space-y-2">
              {messages.phones.map((phone) => (
                <li key={phone}>
                  <a
                    href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                    className="group inline-flex items-center gap-2 text-sm text-white/85 transition-colors hover:text-gold-soft"
                  >
                    <span className="size-1.5 rounded-full bg-gold-soft/70 transition-transform duration-300 group-hover:scale-150" />
                    {phone}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </address>

        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative mt-8 inline-flex h-11 items-center gap-2 overflow-hidden rounded-[6px] bg-gold-soft px-5 text-sm font-semibold text-brand-panel transition-colors hover:bg-white"
        >
          {messages.directionsLabel}
          <ArrowUpRight
            size={16}
            strokeWidth={2}
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </a>
      </div>
    </aside>
  );
}
