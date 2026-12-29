"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api-client";
import { registerVisitor } from "@/lib/chat-session";
import { useLocale } from "@/lib/providers/locale-provider";

type Field = "name" | "phone" | "email" | "consent";

type ChatRegistrationFormProps = {
  onRegistered: (name: string) => void;
};

const BENGALI_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Mirrors chat.session.validation.ts; the server checks everything again. */
const isPhone = (value: string) =>
  /^\+?\d{7,15}$/.test(
    value
      .replace(/[০-৯]/g, (digit) => String(BENGALI_DIGITS.indexOf(digit)))
      .replace(/[\s()-]/g, ""),
  );

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export default function ChatRegistrationForm({
  onRegistered,
}: ChatRegistrationFormProps) {
  const { locale, messages } = useLocale();
  const copy = messages.chatWidget;
  const text = copy.register;

  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(
      () => formRef.current?.querySelector("input")?.focus(),
      120,
    );
    return () => window.clearTimeout(timer);
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const consent = data.get("consent") === "on";

    const next: Partial<Record<Field, string>> = {};
    if (name.length < 2) next.name = text.errors.name;
    if (!isPhone(phone)) next.phone = text.errors.phone;
    if (email && !isEmail(email)) next.email = text.errors.email;
    if (!consent) next.consent = text.errors.consent;
    setErrors(next);
    setFormError(null);

    const firstInvalid = Object.keys(next)[0];
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      await registerVisitor({
        name,
        phone,
        email: email || undefined,
        consent: true,
        locale,
      });
      onRegistered(name);
    } catch (error) {
      const status = error instanceof ApiError ? error.status : undefined;
      setFormError(
        status === 429
          ? copy.errorRateLimited
          : status === 400
            ? text.errors.invalid
            : copy.errorGeneric,
      );
      setIsSubmitting(false);
    }
  };

  const describe = (field: Field) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `chat-${field}-error` : undefined,
  });

  const errorFor = (field: Field) =>
    errors[field] && (
      <p id={`chat-${field}-error`} className="text-xs text-destructive">
        {errors[field]}
      </p>
    );

  const fields = [
    { name: "name", type: "text", autoComplete: "name", maxLength: 80 },
    { name: "phone", type: "tel", autoComplete: "tel", maxLength: 32 },
    { name: "email", type: "email", autoComplete: "email", maxLength: 254 },
  ] as const;

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-2.5">
      <p className="text-sm leading-6">{text.intro}</p>

      {fields.map((field) => (
        <div key={field.name} className="space-y-1">
          <Label htmlFor={`chat-${field.name}`}>{text[field.name]}</Label>
          <Input
            id={`chat-${field.name}`}
            {...field}
            {...describe(field.name)}
            required={field.name !== "email"}
            className="h-10"
          />
          {errorFor(field.name)}
        </div>
      ))}

      <div className="space-y-1.5">
        <label className="flex items-start gap-2 text-xs leading-5">
          <input
            type="checkbox"
            name="consent"
            required
            {...describe("consent")}
            className="mt-0.5 size-4 shrink-0 accent-primary"
          />
          <span>{text.consent}</span>
        </label>
        {errorFor("consent")}
      </div>

      {formError && (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:bg-primary-hover disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        {isSubmitting ? text.submitting : text.submit}
      </button>
    </form>
  );
}
