import { siteConfig } from "@/lib/site.config";

function formatWhatsAppNumber(number: string) {
  const digits = number.replace(/\D/g, "");
  return digits.startsWith("0") ? `880${digits.slice(1)}` : digits;
}

/** Link that opens a WhatsApp chat with the company, with `message` typed in. */
export function getWhatsAppUrl(message: string) {
  return `https://wa.me/${formatWhatsAppNumber(siteConfig.contact.whatsapp)}?text=${encodeURIComponent(message)}`;
}
