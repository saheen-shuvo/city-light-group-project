import type { Locale } from "@/lib/i18n";

export type VacancyJobType =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACT"
  | "INTERNSHIP";

export interface Vacancy {
  id: string;
  title: Record<Locale, string>;
  department: Record<Locale, string>;
  location: Record<Locale, string>;
  jobType: VacancyJobType;
  openings: number;
  /** Last day to apply in Dhaka, as YYYY-MM-DD. */
  deadline: string;
  description: Record<Locale, string>;
  responsibilities: Record<Locale, string[]>;
  requirements: Record<Locale, string[]>;
}
