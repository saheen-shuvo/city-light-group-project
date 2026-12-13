import { APP_NAME } from "@/lib/constants";

export const siteConfig = {
  name: APP_NAME,
  description: "A production-ready real estate platform.",
  apiUrl:
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001/api",
} as const;
