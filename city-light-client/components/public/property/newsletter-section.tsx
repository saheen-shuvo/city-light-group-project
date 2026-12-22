"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/lib/site.config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/lib/providers/locale-provider";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterSection() {
  const { messages } = useLocale();
  const text = messages.property.newsletter;
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = email.trim();

    if (!emailPattern.test(value)) {
      setError(text.emailError);
      return;
    }

    setError("");
    const recipient = siteConfig.contact.email.trim();

    if (!recipient) {
      setError(text.unavailable);
      return;
    }

    setIsSubmitting(true);

    const subject = text.emailSubject;
    const body = text.emailBody.replace("{email}", value);
    const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, 300);
    });

    toast.success(text.opening);
    window.location.href = mailtoUrl;
    setIsSubmitting(false);
  }

  return (
    <section
      aria-labelledby="newsletter-title"
      className="border-t border-border bg-secondary px-5 py-16 sm:px-8 sm:py-20 lg:px-12"
    >
      <div className="mx-auto grid max-w-[1320px] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,520px)] lg:items-center lg:gap-14">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary-text">
            {text.eyebrow}
          </p>
          <h2
            id="newsletter-title"
            className="mt-3 max-w-xl font-serif text-3xl leading-tight text-secondary-foreground sm:text-4xl"
          >
            {text.title}
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
            {text.description}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <Label htmlFor="newsletter-email" className="sr-only">
            {text.email}
          </Label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              id="newsletter-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "newsletter-error" : undefined}
              placeholder={text.placeholder}
              className="h-12 rounded-full border-input bg-background/50 px-5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/40"
            />
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-12 shrink-0 rounded-full px-6 text-sm font-semibold"
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <ArrowRight aria-hidden="true" />
              )}
              {isSubmitting ? text.subscribing : text.subscribe}
            </Button>
          </div>

          {error ? (
            <p
              id="newsletter-error"
              role="alert"
              className="mt-2 text-xs text-destructive"
            >
              {error}
            </p>
          ) : null}

          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            {text.body}
          </p>
        </form>
      </div>
    </section>
  );
}
