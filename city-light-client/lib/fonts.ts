import {
  DM_Sans,
  Geist_Mono,
  Hind_Siliguri,
  Tiro_Bangla,
} from "next/font/google";

export const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

// Not preloaded: a preload applies to every locale, and English pages never
// use these. Bangla pages fetch them as soon as the text needs them.
export const tiroBangla = Tiro_Bangla({
  variable: "--font-tiro-bangla",
  subsets: ["bengali"],
  weight: "400",
  display: "swap",
  preload: false,
});

export const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
});
