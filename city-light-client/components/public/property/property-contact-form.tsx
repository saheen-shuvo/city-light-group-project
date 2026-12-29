"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePropertyInquiry } from "@/hooks/use-property-inquiry";
import { ApiError } from "@/lib/api-client";
import type { PropertyInquiryType } from "@/lib/property-inquiry-service";
import { useLocale } from "@/lib/providers/locale-provider";
import type { Property } from "@/lib/types/property.types";

const EMPTY_VALUES = {
  name: "",
  email: "",
  phone: "",
  date: "",
  time: "",
  message: "",
};

type FieldName = keyof typeof EMPTY_VALUES;
type FieldErrors = Partial<Record<FieldName, string>>;

/** On-screen order, used to focus the first invalid field. */
const FIELD_ORDER: FieldName[] = [
  "name",
  "email",
  "phone",
  "date",
  "time",
  "message",
];

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_VISIT_DAYS_AHEAD = 364;

const fieldClassName =
  "h-12 rounded-full border-input bg-background/50 px-5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/40";

const textareaClassName =
  "min-h-28 w-full resize-y rounded-2xl border border-input bg-background/50 px-5 py-3 text-sm leading-6 text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/40 aria-invalid:border-destructive";

/** Calendar date in Dhaka, where visits take place, as YYYY-MM-DD. */
function getDhakaDate(daysAhead = 0) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(Date.now() + daysAhead * DAY_MS));
}

const toDhakaDateTime = (date: string, time: string) =>
  `${date}T${time}:00+06:00`;

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-2">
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

/** Saves a property inquiry, or a visit request when `type` is VISIT. */
export function PropertyContactForm({
  property,
  type,
}: {
  property: Property;
  type: PropertyInquiryType;
}) {
  const { messages } = useLocale();
  const text = messages.property.inquiry;
  const visitText = messages.property.visit;
  const isVisit = type === "VISIT";
  const submitInquiry = usePropertyInquiry();
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    const message = values.message.trim();

    if (values.name.trim().length < 2) {
      next.name = text.nameError;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = text.emailError;
    }
    if (!/^[+\d][\d\s().-]{6,}$/.test(values.phone.trim())) {
      next.phone = text.phoneError;
    }
    if (!isVisit && message.length < 10) {
      next.message = text.messageError;
    }
    if (isVisit) {
      if (
        !values.date ||
        values.date < getDhakaDate() ||
        values.date > getDhakaDate(MAX_VISIT_DAYS_AHEAD)
      ) {
        next.date = visitText.dateError;
      } else if (
        !values.time ||
        Date.parse(toDhakaDateTime(values.date, values.time)) <= Date.now()
      ) {
        next.time = visitText.timeError;
      }
    }

    return next;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitInquiry.isPending) {
      return;
    }

    const nextErrors = validate();
    const firstInvalid = FIELD_ORDER.find((name) => nextErrors[name]);
    setErrors(nextErrors);

    if (firstInvalid) {
      event.currentTarget
        .querySelector<HTMLElement>(`[name="${firstInvalid}"]`)
        ?.focus();
      return;
    }

    submitInquiry.mutate(
      {
        type,
        propertyId: property.id,
        fullName: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        ...(values.message.trim() ? { message: values.message.trim() } : {}),
        ...(isVisit
          ? { preferredDate: toDhakaDateTime(values.date, values.time) }
          : {}),
      },
      { onSuccess: () => setValues(EMPTY_VALUES) },
    );
  }

  function getSubmitError(error: Error) {
    const status = error instanceof ApiError ? error.status : undefined;

    if (status === 429) {
      return text.errorRateLimited;
    }

    return status === undefined ? text.errorNetwork : text.errorServer;
  }

  /** Props shared by every control, keyed by field name. */
  function control(name: FieldName) {
    const id = `property-${type.toLowerCase()}-${name}`;

    return {
      id,
      name,
      required: !(isVisit && name === "message"),
      value: values[name],
      onChange: (event: { target: { value: string } }) => {
        const { value } = event.target;
        setValues((current) => ({ ...current, [name]: value }));
        setErrors((current) => ({ ...current, [name]: undefined }));
      },
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `${id}-error` : undefined,
    };
  }

  const field = (name: FieldName, label: string) => ({
    id: `property-${type.toLowerCase()}-${name}`,
    label,
    error: errors[name],
  });

  if (submitInquiry.isSuccess) {
    return (
      <div role="status" className="py-4">
        <CheckCircle2 size={28} className="text-success" aria-hidden="true" />
        <p className="mt-4 font-serif text-xl text-foreground">
          {text.successTitle}
        </p>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {isVisit ? text.successVisit : text.successInquiry}
        </p>
        {isVisit ? null : (
          <Button
            type="button"
            variant="outline"
            onClick={() => submitInquiry.reset()}
            className="mt-5 h-11 rounded-full px-5"
          >
            {text.sendAnother}
          </Button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field {...field("name", text.fullName)}>
        <Input
          {...control("name")}
          autoComplete="name"
          maxLength={120}
          className={fieldClassName}
          placeholder={text.yourName}
        />
      </Field>

      <Field {...field("email", text.email)}>
        <Input
          {...control("email")}
          type="email"
          autoComplete="email"
          maxLength={254}
          className={fieldClassName}
          placeholder={text.emailPlaceholder}
        />
      </Field>

      <Field {...field("phone", text.phone)}>
        <Input
          {...control("phone")}
          type="tel"
          autoComplete="tel"
          maxLength={32}
          className={fieldClassName}
          placeholder="+880 1XXX XXXXXX"
        />
      </Field>

      {isVisit ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field {...field("date", visitText.date)}>
            <Input
              {...control("date")}
              type="date"
              min={getDhakaDate()}
              max={getDhakaDate(MAX_VISIT_DAYS_AHEAD)}
              className={fieldClassName}
            />
          </Field>
          <Field {...field("time", visitText.time)}>
            <Input
              {...control("time")}
              type="time"
              className={fieldClassName}
            />
          </Field>
        </div>
      ) : null}

      <Field {...field("message", isVisit ? visitText.message : text.message)}>
        <textarea
          {...control("message")}
          maxLength={2000}
          className={textareaClassName}
          placeholder={
            isVisit
              ? visitText.messagePlaceholder
              : text.messagePlaceholder.replace("{title}", property.title)
          }
        />
      </Field>

      {submitInquiry.isError ? (
        <p role="alert" className="text-sm leading-6 text-destructive">
          {getSubmitError(submitInquiry.error)}
        </p>
      ) : null}

      <Button
        type="submit"
        disabled={submitInquiry.isPending}
        className="h-12 w-full rounded-full text-sm font-semibold"
      >
        {submitInquiry.isPending ? (
          <Loader2 className="animate-spin" aria-hidden="true" />
        ) : (
          <Send aria-hidden="true" />
        )}
        {submitInquiry.isPending
          ? text.sending
          : isVisit
            ? visitText.send
            : text.send}
      </Button>
    </form>
  );
}
