"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { getPropertyLocation } from "@/lib/property-format";
import { siteConfig } from "@/lib/site.config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Property } from "@/lib/types/property.types";
import { useLocale } from "@/lib/providers/locale-provider";

interface PropertyInquiryFormProps {
  property: Property;
}

interface InquiryValues {
  name: string;
  email: string;
  phone: string;
  message: string;
}

type InquiryErrors = Partial<Record<keyof InquiryValues, string>>;

interface InquiryFieldProps {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}

const fieldClassName =
  "h-11 rounded-[6px] border-input bg-background/50 px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/40";

const textareaClassName =
  "min-h-32 w-full resize-y rounded-[6px] border border-input bg-background/50 px-3.5 py-3 text-sm leading-6 text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/40 aria-invalid:border-destructive";

function InquiryField({ id, label, error, children }: InquiryFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-xs font-medium text-foreground">
        {label}
      </Label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs leading-5 text-destructive"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

function validateInquiry(
  values: InquiryValues,
  messages: ReturnType<typeof useLocale>["messages"]["property"]["inquiry"],
): InquiryErrors {
  const errors: InquiryErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();
  const message = values.message.trim();

  if (name.length < 2) {
    errors.name = messages.nameError;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = messages.emailError;
  }

  if (phone && !/^[+\d][\d\s().-]{6,}$/.test(phone)) {
    errors.phone = messages.phoneError;
  }

  if (message.length < 10) {
    errors.message = messages.messageError;
  }

  return errors;
}

export function PropertyInquiryForm({ property }: PropertyInquiryFormProps) {
  const { locale, messages } = useLocale();
  const text = messages.property.inquiry;
  const location = getPropertyLocation(property);
  const recipient = siteConfig.contact.email.trim();
  const [values, setValues] = useState<InquiryValues>({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField<Key extends keyof InquiryValues>(
    key: Key,
    value: InquiryValues[Key],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateInquiry(values, text);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error(text.checkFields);
      return;
    }

    setIsSubmitting(true);

    const subject = `${text.emailSubject}: ${property.title}`;
    const body = [
      `${text.propertyLabel}: ${property.title}`,
      location ? `${text.locationLabel}: ${location}` : "",
      "",
      `${text.nameLabel}: ${values.name.trim()}`,
      `${text.email}: ${values.email.trim()}`,
      values.phone.trim() ? `${text.phoneLabel}: ${values.phone.trim()}` : "",
      "",
      text.emailBody,
      values.message.trim(),
    ]
      .filter(Boolean)
      .join("\n");

    const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, 300);
    });

    if (!recipient) {
      toast.error(
        text.emailUnavailable,
      );
      setIsSubmitting(false);
      return;
    }

    toast.success(text.emailOpening);
    window.location.href = mailtoUrl;
    setIsSubmitting(false);
  }

  return (
    <section
      id="inquiry"
      aria-labelledby="inquiry-title"
      className="min-w-0 scroll-mt-28 rounded-[6px] border border-border bg-card p-6 shadow-xl"
    >
      <span className="block h-1 w-12 rounded-full bg-primary" aria-hidden="true" />
      <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary-text">
        {text.eyebrow}
      </p>
      <h2
        id="inquiry-title"
        className="mt-2 font-serif text-2xl leading-tight text-foreground"
      >
        {text.title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {text.description}
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <InquiryField id="inquiry-name" label={text.fullName} error={errors.name}>
          <Input
            id="inquiry-name"
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "inquiry-name-error" : undefined}
            className={fieldClassName}
            placeholder={text.yourName}
          />
        </InquiryField>

        <InquiryField id="inquiry-email" label={text.email} error={errors.email}>
          <Input
            id="inquiry-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "inquiry-email-error" : undefined}
            className={fieldClassName}
            placeholder={text.emailPlaceholder}
          />
        </InquiryField>

        <InquiryField
          id="inquiry-phone"
          label={text.phone}
          error={errors.phone}
        >
          <Input
            id="inquiry-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "inquiry-phone-error" : undefined}
            className={fieldClassName}
            placeholder="+880 1XXX XXXXXX"
          />
        </InquiryField>

        <InquiryField
          id="inquiry-message"
          label={text.message}
          error={errors.message}
        >
          <textarea
            id="inquiry-message"
            name="message"
            value={values.message}
            onChange={(event) => updateField("message", event.target.value)}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={
              errors.message ? "inquiry-message-error" : undefined
            }
            className={textareaClassName}
            placeholder={text.messagePlaceholder.replace(
              "{title}",
              property.title,
            )}
          />
        </InquiryField>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 w-full text-sm font-semibold"
        >
          {isSubmitting ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <Send aria-hidden="true" />
          )}
          {isSubmitting ? text.preparing : text.send}
        </Button>

        <p className="text-xs leading-5 text-muted-foreground">
          {recipient ? (
            <>
              {text.emailInstructions}{" "}
              <a
                href={`mailto:${recipient}`}
                className="text-primary-text underline underline-offset-4"
              >
                {recipient}
              </a>
              .
            </>
          ) : (
            <>
              {text.speakFirst}{" "}
              <Link
                href={`/${locale}/contact`}
                className="text-primary-text underline underline-offset-4"
              >
                {text.contactSection}
              </Link>
              .
            </>
          )}
        </p>
      </form>
    </section>
  );
}
