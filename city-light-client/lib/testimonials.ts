/**
 * Sample testimonial content for the Testimonials page (frontend only).
 *
 * Names, projects and English quotes are transcribed from the review posters in
 * `public/images/reviews/`; the photos in `public/images/testimonials/` are
 * crops of those posters. Star ratings and Bangla text were written for this
 * page. Confirm every entry is a real, consenting customer before launch.
 */
import type { Locale } from "@/lib/i18n";

type Localized = Record<Locale, string>;

export interface Testimonial {
  id: string;
  name: string;
  image: string;
  role: Localized;
  quote: Localized;
  rating: number;
}

const homeowner = (place: string): Localized => ({
  en: `Homeowner · ${place}`,
  bn: `বাড়ির মালিক · ${place}`,
});

const image = (id: string) => `/images/testimonials/${id}.webp`;

const featuredTestimonials: Testimonial[] = [
  {
    id: "fahim",
    name: "Fahim Ahmed & Nusrat Jahan",
    image: image("fahim"),
    role: homeowner("Skyline Heights, Uttara"),
    quote: {
      en: "City Light Properties truly delivered our dream home. The natural light, spacious balcony, and top-notch construction quality exceeded our expectations!",
      bn: "সিটি লাইট প্রপার্টিজ সত্যিই আমাদের স্বপ্নের বাড়ি বুঝিয়ে দিয়েছে। প্রাকৃতিক আলো, প্রশস্ত বারান্দা এবং উন্নত নির্মাণমান আমাদের প্রত্যাশা ছাড়িয়ে গেছে!",
    },
    rating: 5,
  },
  {
    id: "chowdhury",
    name: "Mrs. Rehana Chowdhury",
    image: image("chowdhury"),
    role: homeowner("Zenith Tower, Dhanmondi"),
    quote: {
      en: "As a retiree, I wanted safety, peace, and reliable customer service. City Light Properties took care of every detail even after handover!",
      bn: "অবসরজীবনে আমি চেয়েছিলাম নিরাপত্তা, শান্তি আর নির্ভরযোগ্য গ্রাহকসেবা। হস্তান্তরের পরেও সিটি লাইট প্রপার্টিজ প্রতিটি বিষয়ের যত্ন নিয়েছে!",
    },
    rating: 5,
  },
  {
    id: "rahman",
    name: "Dr. S. M. Rahman & Dr. Farzana Yasmin",
    image: image("rahman"),
    role: homeowner("Light Breeze, Gulshan"),
    quote: {
      en: "Finding a trustworthy developer in Dhaka is tough, but City Light Properties made the entire process seamless and transparent. Highly recommended!",
      bn: "ঢাকায় বিশ্বস্ত ডেভেলপার পাওয়া কঠিন, কিন্তু সিটি লাইট প্রপার্টিজ পুরো প্রক্রিয়াটি সহজ ও স্বচ্ছ করে দিয়েছে। আমরা জোরালোভাবে সুপারিশ করি!",
    },
    rating: 5,
  },
  {
    id: "zaman",
    name: "Shahed Zaman & Shaila Zaman",
    image: image("zaman"),
    role: homeowner("Ivory Crest, Baridhara"),
    quote: {
      en: "The timely handover and transparent documentation gave us absolute peace of mind. City Light Properties is a partner you can trust for life.",
      bn: "সময়মতো হস্তান্তর এবং স্বচ্ছ কাগজপত্র আমাদের পুরোপুরি নিশ্চিন্ত করেছে। সিটি লাইট প্রপার্টিজ আজীবন আস্থা রাখার মতো সঙ্গী।",
    },
    rating: 5,
  },
];

export const customerReviews: Testimonial[] = [
  {
    id: "tanvir",
    name: "Tanvir Ahmed",
    image: image("tanvir"),
    role: homeowner("Dhaka"),
    quote: {
      en: "Their team handled all the documentation and registration steps patiently, which saved me a lot of running around.",
      bn: "তাদের টিম ধৈর্যের সঙ্গে সব কাগজপত্র ও রেজিস্ট্রেশনের কাজ সামলেছে, ফলে আমার অনেক দৌড়ঝাঁপ বেঁচে গেছে।",
    },
    rating: 5,
  },
  {
    id: "hassan",
    name: "Tanveer Hassan & Family",
    image: image("hassan"),
    role: homeowner("Urban Oasis, Banani"),
    quote: {
      en: "The modern architecture and community amenities make it perfect for our children. City Light Properties built a home where memories thrive.",
      bn: "আধুনিক স্থাপত্য আর কমিউনিটি সুবিধা আমাদের সন্তানদের জন্য দারুণ। সিটি লাইট প্রপার্টিজ এমন একটি বাড়ি বানিয়েছে যেখানে স্মৃতি গড়ে ওঠে।",
    },
    rating: 5,
  },
  {
    id: "minhaj",
    name: "Kazi Minhaj & Sarah Karim",
    image: image("minhaj"),
    role: homeowner("Aura Vista, Bashundhara R/A"),
    quote: {
      en: "From the foundation to the finishing touches, the craftsmanship is remarkable. We love the open ventilation and prompt customer support!",
      bn: "ভিত্তি থেকে ফিনিশিং পর্যন্ত কারুকাজ অসাধারণ। খোলামেলা বাতাস চলাচল আর দ্রুত গ্রাহকসেবা আমাদের খুব ভালো লাগে!",
    },
    rating: 5,
  },
  {
    id: "mahmudul",
    name: "Engr. Mahmudul Hasan & Mrs. Hasan",
    image: image("mahmudul"),
    role: homeowner("City Light Serenity, Mirpur"),
    quote: {
      en: "Being an engineer, I was very particular about structural integrity and compliance. City Light Properties passed with flying colors in every aspect.",
      bn: "একজন প্রকৌশলী হিসেবে কাঠামোগত দৃঢ়তা ও নিয়ম মানা নিয়ে আমি খুব সতর্ক ছিলাম। সিটি লাইট প্রপার্টিজ সব দিক থেকেই চমৎকারভাবে উত্তীর্ণ।",
    },
    rating: 5,
  },
  {
    id: "ariful",
    name: "Ariful Islam & Jannatul Ferdous",
    image: image("ariful"),
    role: homeowner("Horizon View, Mohammadpur"),
    quote: {
      en: "Our children have plenty of space to play, and the rooftop garden is our favorite escape. City Light Properties really understands modern family living.",
      bn: "আমাদের সন্তানদের খেলার প্রচুর জায়গা আছে, আর ছাদবাগান আমাদের প্রিয় আশ্রয়। সিটি লাইট প্রপার্টিজ আধুনিক পারিবারিক জীবন সত্যিই বোঝে।",
    },
    rating: 5,
  },
  ...featuredTestimonials,
];
