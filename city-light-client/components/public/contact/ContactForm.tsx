"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Loader2, Mail, MapPin, Send, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/lib/providers/locale-provider";
import "@/styles/contact/contact.css";

interface ContactValues {
  name: string;
  email: string;
  subject: string;
  location: string;
  message: string;
}

type ContactErrors = Partial<Record<keyof ContactValues, string>>;

const fieldClassName =
  "h-11 rounded-[6px] border-input bg-background/60 px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/40";

const textareaClassName =
  "min-h-36 w-full resize-y rounded-[6px] border border-input bg-background/60 px-3.5 py-3 text-sm leading-6 text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/40 aria-invalid:border-destructive";

function ContactField({
  id,
  label,
  icon,
  error,
  children,
}: {
  id: string;
  label: string;
  icon?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label
        htmlFor={id}
        className="flex items-center gap-1.5 text-xs font-medium text-foreground"
      >
        {icon}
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

export default function ContactForm() {
  const { messages } = useLocale();
  const text = messages.contactPage.form;
  const recipient = messages.contactPage.info.email.trim();
  const [values, setValues] = useState<ContactValues>({
    name: "",
    email: "",
    subject: "",
    location: "",
    message: "",
  });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField<Key extends keyof ContactValues>(
    key: Key,
    value: ContactValues[Key],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function validate(): ContactErrors {
    const nextErrors: ContactErrors = {};
    const name = values.name.trim();
    const email = values.email.trim();
    const subject = values.subject.trim();
    const location = values.location.trim();
    const message = values.message.trim();

    if (name.length < 2) {
      nextErrors.name = text.errors.name;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = text.errors.email;
    }

    if (subject.length < 2) {
      nextErrors.subject = text.errors.subject;
    }

    if (location.length < 2) {
      nextErrors.location = text.errors.location;
    }

    if (message.length < 10) {
      nextErrors.message = text.errors.message;
    }

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error(text.errors.checkFields);
      return;
    }

    setIsSubmitting(true);

    const subject = `${text.emailSubjectPrefix}: ${values.subject.trim()}`;
    const body = [
      `${text.nameLabel}: ${values.name.trim()}`,
      `${text.emailLabel}: ${values.email.trim()}`,
      `${text.locationLabel}: ${values.location.trim()}`,
      "",
      values.message.trim(),
    ].join("\n");

    const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;

    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, 300);
    });

    if (!recipient) {
      toast.error(text.unavailable);
      setIsSubmitting(false);
      return;
    }

    toast.success(text.success);
    window.location.href = mailtoUrl;
    setIsSubmitting(false);
  }

  return (
    <section
      aria-labelledby="contact-form-title"
      className="contact-card relative flex h-full flex-col overflow-hidden rounded-[6px] border border-border bg-card p-6 shadow-[0_24px_50px_-38px_rgba(13,31,24,0.55)] sm:p-9"
    >
      <div
        aria-hidden="true"
        className="contact-orb-late pointer-events-none absolute -right-24 -top-24 size-56 rounded-full bg-gold-soft/15 blur-3xl"
      />

      <div className="relative flex flex-1 flex-col">
        <span
          aria-hidden="true"
          className="block h-1 w-12 rounded-full bg-primary"
        />
        <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
          {text.eyebrow}
        </p>
        <h2
          id="contact-form-title"
          className="mt-2 font-serif text-2xl leading-tight text-foreground sm:text-3xl"
        >
          {text.title}
        </h2>
        <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
          {text.description}
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <ContactField
              id="contact-name"
              label={text.nameLabel}
              icon={<UserRound size={13} aria-hidden="true" />}
              error={errors.name}
            >
              <Input
                id="contact-name"
                name="name"
                autoComplete="name"
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
                className={fieldClassName}
                placeholder={text.namePlaceholder}
              />
            </ContactField>

            <ContactField
              id="contact-email"
              label={text.emailLabel}
              icon={<Mail size={13} aria-hidden="true" />}
              error={errors.email}
            >
              <Input
                id="contact-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "contact-email-error" : undefined
                }
                className={fieldClassName}
                placeholder={text.emailPlaceholder}
              />
            </ContactField>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <ContactField
              id="contact-subject"
              label={text.subjectLabel}
              error={errors.subject}
            >
              <Input
                id="contact-subject"
                name="subject"
                value={values.subject}
                onChange={(event) => updateField("subject", event.target.value)}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={
                  errors.subject ? "contact-subject-error" : undefined
                }
                className={fieldClassName}
                placeholder={text.subjectPlaceholder}
              />
            </ContactField>

            <ContactField
              id="contact-location"
              label={text.locationLabel}
              icon={<MapPin size={13} aria-hidden="true" />}
              error={errors.location}
            >
              <Input
                id="contact-location"
                name="location"
                value={values.location}
                onChange={(event) =>
                  updateField("location", event.target.value)
                }
                aria-invalid={Boolean(errors.location)}
                aria-describedby={
                  errors.location ? "contact-location-error" : undefined
                }
                className={fieldClassName}
                placeholder={text.locationPlaceholder}
              />
            </ContactField>
          </div>

          <ContactField
            id="contact-message"
            label={text.messageLabel}
            error={errors.message}
          >
            <textarea
              id="contact-message"
              name="message"
              value={values.message}
              onChange={(event) => updateField("message", event.target.value)}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={
                errors.message ? "contact-message-error" : undefined
              }
              className={textareaClassName}
              placeholder={text.messagePlaceholder}
            />
          </ContactField>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="contact-shimmer relative h-11 overflow-hidden px-6 text-sm font-semibold"
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Send aria-hidden="true" />
              )}
              {isSubmitting ? text.sending : text.submit}
            </Button>
            <p className="text-xs leading-5 text-muted-foreground">
              {text.mailHint}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
