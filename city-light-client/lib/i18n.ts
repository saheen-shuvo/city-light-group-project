import type englishMessages from "../messages/en.json";

export const locales = ["en", "bn"] as const;

export type Locale = (typeof locales)[number];
export type Messages = typeof englishMessages;

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export function localizedPath(locale: Locale, path: string): string {
  if (
    path.startsWith("#") ||
    /^(https?:|mailto:|tel:|sms:)/i.test(path) ||
    path.startsWith("//")
  ) {
    return path;
  }

  const [pathname, ...suffix] = path.split(/(?=[?#])/);
  const suffixText = suffix.join("");
  const existingLocale = pathname.match(/^\/(en|bn)(?=\/|$)/)?.[1];

  if (existingLocale) {
    return `/${locale}${pathname.slice(existingLocale.length + 1)}${suffixText}`;
  }

  if (pathname === "/") {
    return `/${locale}${suffixText}`;
  }

  if (
    pathname === "/admin-login" ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/api")
  ) {
    return `${pathname}${suffixText}`;
  }

  return `/${locale}${pathname}${suffixText}`;
}

export function equivalentLocalePath(
  pathname: string,
  locale: Locale,
): string {
  const pathWithoutLocale = pathname.replace(/^\/(en|bn)(?=\/|$)/, "") || "/";
  const supportsEquivalent =
    pathWithoutLocale === "/" ||
    pathWithoutLocale === "/about" ||
    pathWithoutLocale === "/properties" ||
    /^\/properties\/[^/]+$/.test(pathWithoutLocale) ||
    pathWithoutLocale === "/construction-status" ||
    /^\/construction-status\/[^/]+$/.test(pathWithoutLocale) ||
    pathWithoutLocale === "/land-acquisition" ||
    pathWithoutLocale === "/testimonials" ||
    pathWithoutLocale === "/nrb" ||
    pathWithoutLocale === "/careers" ||
    pathWithoutLocale === "/contact";

  return supportsEquivalent
    ? `/${locale}${pathWithoutLocale === "/" ? "" : pathWithoutLocale}`
    : `/${locale}`;
}
