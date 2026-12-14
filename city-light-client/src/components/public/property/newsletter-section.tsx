"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site.config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = email.trim();

    if (!emailPattern.test(value)) {
      setError("Enter a valid email address to subscribe.");
      return;
    }

    setError("");
    const recipient = siteConfig.contact.email.trim();

    if (!recipient) {
      setError("Newsletter subscriptions are not available right now.");
      return;
    }

    setIsSubmitting(true);

    const subject = "Newsletter subscription";
    const body = `Please add ${value} to the City Light Group newsletter list.`;
    const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, 300);
    });

    toast.success("Your email app is opening to confirm your subscription.");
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
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">
            Stay in the know
          </p>
          <h2
            id="newsletter-title"
            className="mt-3 max-w-xl font-serif text-3xl leading-tight text-secondary-foreground sm:text-4xl"
          >
            New listings, quietly delivered.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
            A considered note when a property worth seeing joins the
            collection. No noise, no daily inbox clutter.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <Label htmlFor="newsletter-email" className="sr-only">
            Email address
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
              placeholder="Your email address"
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
              {isSubmitting ? "Subscribing…" : "Subscribe"}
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
            We respect your inbox. Unsubscribe at any time.
          </p>
        </form>
      </div>
    </section>
  );
}
