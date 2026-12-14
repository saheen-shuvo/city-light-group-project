"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site.config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Property } from "@/types/property.types";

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
  "h-11 rounded-lg border-input bg-background/50 px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/40";

const textareaClassName =
  "min-h-32 w-full resize-y rounded-lg border border-input bg-background/50 px-3.5 py-3 text-sm leading-6 text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/40 aria-invalid:border-destructive";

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

function validateInquiry(values: InquiryValues): InquiryErrors {
  const errors: InquiryErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();
  const message = values.message.trim();

  if (name.length < 2) {
    errors.name = "Please enter your full name.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (phone && !/^[+\d][\d\s().-]{6,}$/.test(phone)) {
    errors.phone = "Please enter a valid phone number.";
  }

  if (message.length < 10) {
    errors.message = "Please share a little more detail (at least 10 characters).";
  }

  return errors;
}

export function PropertyInquiryForm({ property }: PropertyInquiryFormProps) {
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

    const nextErrors = validateInquiry(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please check the highlighted fields.");
      return;
    }

    setIsSubmitting(true);

    const subject = `Property enquiry: ${property.title}`;
    const body = [
      `Property: ${property.title}`,
      `Location: ${property.address ?? property.location.name}`,
      "",
      `Name: ${values.name.trim()}`,
      `Email: ${values.email.trim()}`,
      values.phone.trim() ? `Phone: ${values.phone.trim()}` : "",
      "",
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
        "Email enquiries are not available right now. Please use the contact section.",
      );
      setIsSubmitting(false);
      return;
    }

    toast.success("Your email app is opening with the enquiry details.");
    window.location.href = mailtoUrl;
    setIsSubmitting(false);
  }

  return (
    <section
      id="inquiry"
      aria-labelledby="inquiry-title"
      className="min-w-0 scroll-mt-28 rounded-2xl border border-border bg-card p-6 shadow-xl"
    >
      <span className="block h-1 w-12 rounded-full bg-primary" aria-hidden="true" />
      <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">
        Private enquiry
      </p>
      <h2
        id="inquiry-title"
        className="mt-2 font-serif text-2xl leading-tight text-foreground"
      >
        Arrange a viewing
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Share your details and our team will follow up about this property.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <InquiryField id="inquiry-name" label="Full name" error={errors.name}>
          <Input
            id="inquiry-name"
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "inquiry-name-error" : undefined}
            className={fieldClassName}
            placeholder="Your name"
          />
        </InquiryField>

        <InquiryField id="inquiry-email" label="Email" error={errors.email}>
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
            placeholder="you@example.com"
          />
        </InquiryField>

        <InquiryField
          id="inquiry-phone"
          label="Phone (optional)"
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
          label="Message"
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
            placeholder={`Tell us what you would like to know about ${property.title}.`}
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
          {isSubmitting ? "Preparing enquiry…" : "Send enquiry"}
        </Button>

        <p className="text-xs leading-5 text-muted-foreground">
          {recipient ? (
            <>
              This opens your email app with the enquiry ready to send. You can
              also email{" "}
              <a
                href={`mailto:${recipient}`}
                className="text-primary underline underline-offset-4"
              >
                {recipient}
              </a>
              .
            </>
          ) : (
            <>
              Prefer to speak with us first? Reach our team through the{" "}
              <Link
                href="/#contact"
                className="text-primary underline underline-offset-4"
              >
                contact section
              </Link>
              .
            </>
          )}
        </p>
      </form>
    </section>
  );
}
