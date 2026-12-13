import { APP_NAME } from "@/lib/constants";

export const siteConfig = {
  name: APP_NAME,
  description:
    "A thoughtful, people-first approach to finding your next place.",
  apiUrl:
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001/api",
  contact: {
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "",
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  },
  social: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
    linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL ?? "",
  },
} as const;
