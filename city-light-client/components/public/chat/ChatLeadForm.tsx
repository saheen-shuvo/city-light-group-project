"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ApiError } from "@/lib/api-client";
import { submitLead } from "@/lib/chat-service";
import { useLocale } from "@/lib/providers/locale-provider";
import type { ChatAction, LeadReceipt } from "@/lib/types/chat.types";

/** Version of the consent wording in messages/*.json; the API checks it. */
const CONSENT_VERSION = "lead-2026-12-v1";

const TYPES = {
  visit: "SITE_VISIT",
  enquire: "PROPERTY_ENQUIRY",
  consult: "CONSULTATION",
  landowner: "LANDOWNER",
  support: "SUPPORT",
} as const;

export type LeadRequest = ChatAction & { kind: keyof typeof TYPES };

type ChatLeadFormProps = {
  request: LeadRequest;
  onClose: () => void;
  onExpired: () => void;
  onNavigate: () => void;
};

const fieldClassName =
  "mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-base outline-none focus:border-primary sm:text-sm";
const linkClassName = "underline underline-offset-2 hover:text-primary-text";

/** Asks our team to get in touch. Name and phone are already registered. */
export default function ChatLeadForm({
  request,
  onClose,
  onExpired,
  onNavigate,
}: ChatLeadFormProps) {
  const { locale, messages } = useLocale();
  const text = messages.chatWidget.lead;
  const { kind, label, slug } = request;
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<LeadReceipt | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    boxRef.current?.focus({ preventScroll: true });
    boxRef.current?.scrollIntoView({ block: "nearest" });
  }, [receipt]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    if (data.get("consent") !== "on") {
      setError(text.consentRequired);
      return;
    }

    setError("");
    setIsSending(true);
    try {
      const message = String(data.get("message") ?? "").trim();
      const date = String(data.get("date") ?? "");
      setReceipt(
        await submitLead({
          type: TYPES[kind],
          locale,
          consent: true,
          consentVersion: CONSENT_VERSION,
          ...(slug ? { propertySlug: slug } : {}),
          ...(message ? { message } : {}),
          ...(date ? { preferredDate: date } : {}),
        }),
      );
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) {
        onExpired();
        return;
      }
      setError(text.error);
    } finally {
      setIsSending(false);
    }
  };

  // The site's own forms, for those who would rather use them.
  const alternative =
    kind === "landowner"
      ? { href: `/${locale}/land-acquisition`, label: text.landForm }
      : slug && (kind === "visit" || kind === "enquire")
        ? {
            href: `/${locale}/properties/${encodeURIComponent(slug)}#${kind === "visit" ? "visit" : "inquiry"}`,
            label: text.propertyForm,
          }
        : { href: `/${locale}/contact`, label: text.contactPage };

  return (
    <div
      ref={boxRef}
      tabIndex={-1}
      role="group"
      aria-label={label}
      className="rounded-2xl border border-primary/40 p-3 text-xs leading-5 outline-none"
    >
      <p className="text-sm font-semibold">{label}</p>

      {receipt ? (
        <div role="status">
          <p className="mt-1">{receipt.confirmation}</p>
          <p className="mt-2 flex flex-wrap gap-4">
            <a className={linkClassName} href={`tel:${receipt.phone}`}>
              {text.call.replace("{phone}", receipt.phone)}
            </a>
            <button type="button" className={linkClassName} onClick={onClose}>
              {text.close}
            </button>
          </p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          {kind === "visit" && (
            <label className="mt-2 block">
              {text.date}
              <input
                type="date"
                name="date"
                min={new Date().toLocaleDateString("en-CA", {
                  timeZone: "Asia/Dhaka",
                })}
                className={fieldClassName}
              />
            </label>
          )}
          <label className="mt-2 block">
            {text.message}
            <textarea
              name="message"
              rows={2}
              maxLength={1000}
              className={fieldClassName}
            />
          </label>
          <label className="mt-2 flex items-start gap-2">
            <input type="checkbox" name="consent" className="mt-1" />
            <span>{text.consent}</span>
          </label>
          {error && (
            <p role="alert" className="mt-2 text-destructive">
              {error}
            </p>
          )}
          <div className="mt-3 flex gap-2">
            <button
              type="submit"
              disabled={isSending}
              className="rounded-full bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-50"
            >
              {isSending ? text.sending : text.submit}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-border px-4 py-2"
            >
              {text.cancel}
            </button>
          </div>
          <p className="mt-2">
            {/* A plain link, so the property page hears a hash change. */}
            {alternative.href.includes("#") ? (
              <a className={linkClassName} href={alternative.href} onClick={onNavigate}>
                {alternative.label}
              </a>
            ) : (
              <Link
                className={linkClassName}
                href={alternative.href}
                prefetch={false}
                onClick={onNavigate}
              >
                {alternative.label}
              </Link>
            )}
          </p>
        </form>
      )}
    </div>
  );
}
