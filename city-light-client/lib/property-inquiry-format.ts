import type { PropertyInquiryType } from "@/lib/property-inquiry-service";

export const inquiryTypeLabels: Record<PropertyInquiryType, string> = {
  INTEREST: "Property inquiry",
  VISIT: "Visit request",
};

/** Always Dhaka time: visits happen there, wherever the admin is. */
export function formatInquiryDate(value: string) {
  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  }).format(new Date(value));
}
