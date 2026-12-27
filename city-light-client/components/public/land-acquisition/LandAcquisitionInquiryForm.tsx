"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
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

const inputClassName =
  "h-11 rounded-[6px] border-input bg-background/60 px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/40";

function InquiryField({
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
    <div className="space-y-2">
      <Label
        htmlFor={id}
        className="text-xs font-medium text-foreground"
      >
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
      event.currentTarget
        .querySelector<HTMLElement>('[aria-invalid="true"]')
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

  const selectClassName =
    "h-11 w-full rounded-[6px] border border-input bg-background/60 px-3.5 text-sm text-foreground outline-none transition-colors focus:border-ring focus:ring-3 focus:ring-ring/40 aria-invalid:border-destructive";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={submitInquiry.isPending}
      className="mt-7"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <InquiryField
          id="land-full-name"
          label={text.fullNameLabel}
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
            className={inputClassName}
            placeholder={text.fullNamePlaceholder}
          />
        </InquiryField>

        <InquiryField
          id="land-property-category"
          label={text.propertyCategoryLabel}
          error={errors.propertyCategory}
        >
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
            className={selectClassName}
          >
            <option value=""> {text.propertyCategoryPlaceholder}</option>
            <option value="residential">{text.residentialOption}</option>
          </select>
        </InquiryField>

        <InquiryField
          id="land-address"
          label={text.landAddressLabel}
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
            className={inputClassName}
            placeholder={text.landAddressPlaceholder}
          />
        </InquiryField>

        <InquiryField
          id="land-location"
          label={text.locationLabel}
          error={errors.location}
        >
          <select
            id="land-location"
            name="location"
            value={values.location}
            onChange={(event) => updateField("location", event.target.value)}
            aria-invalid={Boolean(errors.location)}
            aria-describedby={
              errors.location ? "land-location-error" : undefined
            }
            className={selectClassName}
          >
            <option value=""> {text.locationPlaceholder}</option>
            <option value="mirpur-12">{text.locations.mirpur12}</option>
            <option value="pallabi">{text.locations.pallabi}</option>
            <option value="sagufta-housing">
              {text.locations.saguftaHousing}
            </option>
            <option value="uttara-sector-17">
              {text.locations.uttaraSector17}
            </option>
          </select>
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
            className={inputClassName}
            placeholder={text.phonePlaceholder}
          />
        </InquiryField>

        <InquiryField
          id="land-size"
          label={text.landSizeLabel}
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
            className={inputClassName}
            placeholder={text.landSizePlaceholder}
          />
        </InquiryField>

        <InquiryField
          id="land-email"
          label={text.emailLabel}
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
            className={inputClassName}
            placeholder={text.emailPlaceholder}
          />
        </InquiryField>
      </div>

      <Button
        type="submit"
        disabled={submitInquiry.isPending}
        className="mt-7 h-11 px-6 text-sm font-semibold"
      >
        {submitInquiry.isPending ? (
          <>
            <Loader2
              size={16}
              aria-hidden="true"
              className="animate-spin"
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
          className={`mt-4 text-sm leading-6 ${
            feedback.type === "error"
              ? "text-destructive"
              : "text-primary-text"
          }`}
        >
          {feedback.message}
        </p>
      ) : null}
    </form>
  );
}
