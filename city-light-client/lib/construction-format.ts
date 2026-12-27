import type { Locale } from "@/lib/i18n";
import { formatPropertyDate } from "@/lib/property-format";

function getNumberLocale(locale: Locale) {
  return locale === "bn" ? "bn-BD" : "en-BD";
}

export function formatConstructionNumber(
  value: number,
  locale: Locale,
): string {
  return new Intl.NumberFormat(getNumberLocale(locale)).format(value);
}

export function formatConstructionPercent(
  value: number,
  locale: Locale,
): string {
  return `${new Intl.NumberFormat(getNumberLocale(locale), {
    maximumFractionDigits: 0,
  }).format(Math.round(value))}%`;
}

export function padConstructionStageNumber(
  stageId: number,
  locale: Locale,
): string {
  return formatConstructionNumber(stageId, locale).padStart(
    2,
    locale === "bn" ? "০" : "0",
  );
}

export function formatConstructionDate(
  value: string,
  locale: Locale,
): string {
  return formatPropertyDate(value, locale) ?? value;
}

export function fillConstructionTemplate(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
