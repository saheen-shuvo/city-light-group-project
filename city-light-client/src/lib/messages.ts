import "server-only";
import type { Locale, Messages } from "@/lib/i18n";

export async function getMessages(locale: Locale): Promise<Messages> {
  if (locale === "bn") {
    return (await import("../../messages/bn.json")).default;
  }

  return (await import("../../messages/en.json")).default;
}
