import type { Vacancy } from "@/lib/types/vacancy.types";

/** SAMPLE DATA: replace with real vacancies before this page goes live. */
const VACANCIES: Vacancy[] = [
  {
    id: "sales-executive",
    title: { en: "Sales Executive", bn: "সেলস এক্সিকিউটিভ" },
    department: { en: "Sales & Marketing", bn: "সেলস ও মার্কেটিং" },
    location: { en: "Pallabi, Dhaka", bn: "পল্লবী, ঢাকা" },
    jobType: "FULL_TIME",
    openings: 3,
    deadline: "2027-02-28",
    description: {
      en: "Help customers find the right apartment and guide them from the first inquiry to booking.",
      bn: "গ্রাহকদের উপযুক্ত অ্যাপার্টমেন্ট খুঁজে পেতে সাহায্য করা এবং প্রথম যোগাযোগ থেকে বুকিং পর্যন্ত সহযোগিতা করা।",
    },
    responsibilities: {
      en: [
        "Respond to customer inquiries by phone, email and in person",
        "Arrange and attend project site visits",
        "Follow up with customers and keep sales records up to date",
      ],
      bn: [
        "ফোন, ইমেইল ও সরাসরি গ্রাহকদের প্রশ্নের উত্তর দেওয়া",
        "প্রজেক্টের সাইট ভিজিটের আয়োজন করা ও উপস্থিত থাকা",
        "গ্রাহকদের সঙ্গে নিয়মিত যোগাযোগ রাখা এবং বিক্রয়ের তথ্য হালনাগাদ করা",
      ],
    },
    requirements: {
      en: [
        "Bachelor's degree in any subject",
        "Good communication skills in Bangla and English",
        "Sales experience in real estate is an advantage",
      ],
      bn: [
        "যেকোনো বিষয়ে স্নাতক ডিগ্রি",
        "বাংলা ও ইংরেজিতে ভালো যোগাযোগ দক্ষতা",
        "রিয়েল এস্টেট বিক্রয়ে অভিজ্ঞতা থাকলে অগ্রাধিকার দেওয়া হবে",
      ],
    },
  },
  {
    id: "site-engineer",
    title: { en: "Site Engineer (Civil)", bn: "সাইট ইঞ্জিনিয়ার (সিভিল)" },
    department: { en: "Engineering", bn: "ইঞ্জিনিয়ারিং" },
    location: { en: "Mirpur, Dhaka", bn: "মিরপুর, ঢাকা" },
    jobType: "FULL_TIME",
    openings: 2,
    deadline: "2027-02-15",
    description: {
      en: "Supervise daily construction work and make sure it follows the drawings, schedule and safety rules.",
      bn: "প্রতিদিনের নির্মাণকাজ তদারকি করা এবং ড্রয়িং, সময়সূচি ও নিরাপত্তা নিয়ম অনুযায়ী কাজ নিশ্চিত করা।",
    },
    responsibilities: {
      en: [
        "Supervise contractors and workers on site",
        "Check the quality of materials and completed work",
        "Prepare daily progress reports",
      ],
      bn: [
        "সাইটে ঠিকাদার ও কর্মীদের কাজ তদারকি করা",
        "নির্মাণসামগ্রী ও সম্পন্ন কাজের মান যাচাই করা",
        "প্রতিদিনের কাজের অগ্রগতির রিপোর্ট তৈরি করা",
      ],
    },
    requirements: {
      en: [
        "Diploma or BSc in Civil Engineering",
        "At least 2 years of experience in building construction",
        "Able to read structural and architectural drawings",
      ],
      bn: [
        "সিভিল ইঞ্জিনিয়ারিংয়ে ডিপ্লোমা বা বিএসসি",
        "ভবন নির্মাণে কমপক্ষে ২ বছরের অভিজ্ঞতা",
        "স্ট্রাকচারাল ও আর্কিটেকচারাল ড্রয়িং বোঝার দক্ষতা",
      ],
    },
  },
  {
    id: "architect",
    title: { en: "Architect", bn: "আর্কিটেক্ট" },
    department: { en: "Design", bn: "ডিজাইন" },
    location: { en: "Pallabi, Dhaka", bn: "পল্লবী, ঢাকা" },
    jobType: "CONTRACT",
    openings: 1,
    deadline: "2027-01-31",
    description: {
      en: "Design residential and commercial buildings and prepare drawings for approval and construction.",
      bn: "আবাসিক ও বাণিজ্যিক ভবনের নকশা করা এবং অনুমোদন ও নির্মাণের জন্য ড্রয়িং তৈরি করা।",
    },
    responsibilities: {
      en: [
        "Prepare concept designs, floor plans and 3D views",
        "Work with engineers to finalize drawings",
        "Visit sites to check that work matches the design",
      ],
      bn: [
        "প্রাথমিক নকশা, ফ্লোর প্ল্যান ও থ্রিডি ভিউ তৈরি করা",
        "ইঞ্জিনিয়ারদের সঙ্গে কাজ করে ড্রয়িং চূড়ান্ত করা",
        "নকশা অনুযায়ী কাজ হচ্ছে কি না তা সাইটে গিয়ে যাচাই করা",
      ],
    },
    requirements: {
      en: [
        "Bachelor's degree in Architecture",
        "Skilled in AutoCAD and SketchUp or similar software",
        "A portfolio of previous work",
      ],
      bn: [
        "আর্কিটেকচারে স্নাতক ডিগ্রি",
        "অটোক্যাড ও স্কেচআপ বা অনুরূপ সফটওয়্যারে দক্ষতা",
        "আগের কাজের পোর্টফোলিও",
      ],
    },
  },
];

/** The only place vacancies come from. Call the API here once it exists. */
async function getVacancies(): Promise<Vacancy[]> {
  return VACANCIES;
}

/** Vacancies that still accept applications today in Dhaka, soonest deadline first. */
export async function getOpenVacancies(): Promise<Vacancy[]> {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return (await getVacancies())
    .filter((vacancy) => vacancy.deadline >= today)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
}
