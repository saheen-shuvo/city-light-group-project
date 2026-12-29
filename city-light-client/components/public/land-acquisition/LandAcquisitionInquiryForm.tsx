"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, ChevronDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLandInquiry } from "@/hooks/use-land-inquiry";
import { ApiError } from "@/lib/api-client";
import type { LandInquiryPayload } from "@/lib/land-inquiry-service";
import { useLocale } from "@/lib/providers/locale-provider";

type InquiryValues = {
  fullName: string;
  propertyCategory: string;
  landAddress: string;
  location: string;
  phone: string;
  landSize: string;
  email: string;
};

type InquiryErrors = Partial<Record<keyof InquiryValues, string>>;

type SubmissionFeedback =
  | { type: "success"; message: string }
  | { type: "error"; message: string };

const controlClassName =
  "h-11 w-full rounded-md border border-foreground/20 bg-background px-3.5 text-base text-foreground outline-none transition-colors duration-200 placeholder:text-muted-foreground hover:border-foreground/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 aria-invalid:border-destructive aria-invalid:hover:border-destructive md:text-sm dark:bg-background";

const legendClassName =
  "mb-4 w-full border-b border-gold/35 pb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold";

function InquiryField({
  id,
  label,
  optionalLabel,
  error,
  className = "",
  children,
}: {
  id: string;
  label: string;
  /** Set for optional fields; required fields get an asterisk instead. */
  optionalLabel?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`min-w-0 space-y-1.5 ${className}`}>
      <Label
        htmlFor={id}
        className="flex-wrap gap-x-1.5 gap-y-1 text-sm leading-5 text-foreground"
      >
        {label}
        {optionalLabel ? (
          <span className="text-xs font-normal text-muted-foreground">
            ({optionalLabel})
          </span>
        ) : (
          // The control's `required` attribute announces this to screen readers.
          <span aria-hidden="true" className="text-destructive">
            *
          </span>
        )}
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

function SelectControl({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      {children}
      <ChevronDown
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}

export default function LandAcquisitionInquiryForm() {
  const { messages } = useLocale();
  const text = messages.landAcquisitionPage.form;
  const submitInquiry = useLandInquiry();
  const [values, setValues] = useState<InquiryValues>({
    fullName: "",
    propertyCategory: "",
    landAddress: "",
    location: "",
    phone: "",
    landSize: "",
    email: "",
  });
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [feedback, setFeedback] = useState<SubmissionFeedback | null>(null);

  function updateField<Key extends keyof InquiryValues>(
    key: Key,
    value: InquiryValues[Key],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setFeedback(null);
  }

  function validate(): InquiryErrors {
    const nextErrors: InquiryErrors = {};
    const email = values.email.trim();
    const landSize = values.landSize.trim();

    if (!values.fullName.trim()) {
      nextErrors.fullName = text.errors.fullName;
    }
    if (!values.propertyCategory) {
      nextErrors.propertyCategory = text.errors.propertyCategory;
    }
    if (!values.phone.trim()) {
      nextErrors.phone = text.errors.phone;
    }
    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      nextErrors.email = text.errors.email;
    }
    if (landSize) {
      const numericSize = Number(landSize);
      if (!Number.isFinite(numericSize) || numericSize <= 0) {
        nextErrors.landSize = text.errors.landSize;
      }
    }

    return nextErrors;
  }

  function getSubmissionError(error: unknown) {
    if (error instanceof ApiError) {
      if (error.status === 429) {
        return text.feedback.errorRateLimited;
      }
      if (error.status === 400) {
        return text.feedback.errorValidation;
      }
      if (error.status === undefined) {
        return text.feedback.errorNetwork;
      }
    }

    return text.feedback.errorServer;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitInquiry.isPending) {
      return;
    }

    const nextErrors = validate();
    setErrors(nextErrors);
    setFeedback(null);

    if (Object.keys(nextErrors).length > 0) {
      // Listed in on-screen order. Looked up by name because `aria-invalid`
      // is not in the DOM until the next render.
      const firstInvalid = (
        ["fullName", "phone", "email", "propertyCategory", "landSize"] as const
      ).find((key) => nextErrors[key]);
      event.currentTarget
        .querySelector<HTMLElement>(`[name="${firstInvalid}"]`)
        ?.focus();
      return;
    }

    const payload: LandInquiryPayload = {
      fullName: values.fullName.trim(),
      propertyCategory: "residential",
      phone: values.phone.trim(),
      ...(values.landAddress.trim()
        ? { landAddress: values.landAddress.trim() }
        : {}),
      ...(values.location
        ? {
            location: values.location as LandInquiryPayload["location"],
          }
        : {}),
      ...(values.landSize.trim()
        ? { landSizeKatha: Number(values.landSize.trim()) }
        : {}),
      ...(values.email.trim()
        ? { email: values.email.trim() }
        : {}),
    };

    try {
      await submitInquiry.mutateAsync(payload);
      setValues({
        fullName: "",
        propertyCategory: "",
        landAddress: "",
        location: "",
        phone: "",
        landSize: "",
        email: "",
      });
      setErrors({});
      setFeedback({ type: "success", message: text.feedback.success });
    } catch (error) {
      setFeedback({
        type: "error",
        message: getSubmissionError(error),
      });
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={submitInquiry.isPending}
      aria-labelledby="joint-venture-title"
    >
      <p className="text-xs leading-5 text-muted-foreground">
        {text.requiredNote}
      </p>

      <fieldset className="mt-5">
        <legend className={legendClassName}>{text.contactGroup}</legend>
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-x-5">
          <InquiryField
            id="land-full-name"
            label={text.fullNameLabel}
            className="sm:col-span-2"
            error={errors.fullName}
          >
            <Input
              id="land-full-name"
              name="fullName"
              autoComplete="name"
              required
              value={values.fullName}
              onChange={(event) => updateField("fullName", event.target.value)}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={
                errors.fullName ? "land-full-name-error" : undefined
              }
              className={controlClassName}
              placeholder={text.fullNamePlaceholder}
            />
          </InquiryField>
          <InquiryField
            id="land-phone"
            label={text.phoneLabel}
            error={errors.phone}
          >
            <Input
              id="land-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              value={values.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "land-phone-error" : undefined}
              className={controlClassName}
              placeholder={text.phonePlaceholder}
            />
          </InquiryField>
          <InquiryField
            id="land-email"
            label={text.emailLabel}
            optionalLabel={text.optional}
            error={errors.email}
          >
            <Input
              id="land-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "land-email-error" : undefined}
              className={controlClassName}
              placeholder={text.emailPlaceholder}
            />
          </InquiryField>
        </div>
      </fieldset>

      <fieldset className="mt-7">
        <legend className={legendClassName}>{text.propertyGroup}</legend>
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-x-5">
          <InquiryField
            id="land-property-category"
            label={text.propertyCategoryLabel}
            error={errors.propertyCategory}
          >
            <SelectControl>
              <select
                id="land-property-category"
                name="propertyCategory"
                required
                value={values.propertyCategory}
                onChange={(event) =>
                  updateField("propertyCategory", event.target.value)
                }
                aria-invalid={Boolean(errors.propertyCategory)}
                aria-describedby={
                  errors.propertyCategory
                    ? "land-property-category-error"
                    : undefined
                }
                className={`${controlClassName} appearance-none pr-10`}
              >
                <option value="">{text.propertyCategoryPlaceholder}</option>
                <option value="residential">{text.residentialOption}</option>
              </select>
            </SelectControl>
          </InquiryField>
          <InquiryField
            id="land-location"
            label={text.locationLabel}
            optionalLabel={text.optional}
            error={errors.location}
          >
            <SelectControl>
              <select
                id="land-location"
                name="location"
                value={values.location}
                onChange={(event) => updateField("location", event.target.value)}
                aria-invalid={Boolean(errors.location)}
                aria-describedby={
                  errors.location ? "land-location-error" : undefined
                }
                className={`${controlClassName} appearance-none pr-10`}
              >
                <option value="">{text.locationPlaceholder}</option>
                <option value="mirpur-12">{text.locations.mirpur12}</option>
                <option value="pallabi">{text.locations.pallabi}</option>
                <option value="sagufta-housing">
                  {text.locations.saguftaHousing}
                </option>
                <option value="uttara-sector-17">
                  {text.locations.uttaraSector17}
                </option>
              </select>
            </SelectControl>
          </InquiryField>
          <InquiryField
            id="land-size"
            label={text.landSizeLabel}
            optionalLabel={text.optional}
            error={errors.landSize}
          >
            <Input
              id="land-size"
              name="landSize"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              value={values.landSize}
              onChange={(event) => updateField("landSize", event.target.value)}
              aria-invalid={Boolean(errors.landSize)}
              aria-describedby={
                errors.landSize ? "land-size-error" : undefined
              }
              className={controlClassName}
              placeholder={text.landSizePlaceholder}
            />
          </InquiryField>
          <InquiryField
            id="land-address"
            label={text.landAddressLabel}
            optionalLabel={text.optional}
            error={errors.landAddress}
          >
            <Input
              id="land-address"
              name="landAddress"
              value={values.landAddress}
              onChange={(event) =>
                updateField("landAddress", event.target.value)
              }
              aria-invalid={Boolean(errors.landAddress)}
              aria-describedby={
                errors.landAddress ? "land-address-error" : undefined
              }
              className={controlClassName}
              placeholder={text.landAddressPlaceholder}
            />
          </InquiryField>
        </div>
      </fieldset>

      <Button
        type="submit"
        disabled={submitInquiry.isPending}
        className="mt-7 h-auto min-h-12 w-full whitespace-normal px-6 py-3 text-sm font-semibold dark:bg-gold dark:text-gold-foreground dark:hover:bg-gold-soft"
      >
        {submitInquiry.isPending ? (
          <>
            <Loader2
              size={16}
              aria-hidden="true"
              className="animate-spin motion-reduce:animate-none"
            />
            {text.feedback.loading}
          </>
        ) : (
          text.submit
        )}
      </Button>

      {feedback ? (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          aria-live={feedback.type === "error" ? "assertive" : "polite"}
          className={`mt-4 flex items-start gap-3 rounded-md border px-4 py-3 text-sm leading-6 ${
            feedback.type === "error"
              ? "border-destructive/40 text-destructive"
              : "border-success/40 text-foreground"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
          ) : (
            <CheckCircle2
              size={18}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-success"
            />
          )}
          {feedback.message}
        </p>
      ) : null}
    </form>
  );
}
