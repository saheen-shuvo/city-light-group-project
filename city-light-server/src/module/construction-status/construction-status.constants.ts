import type { TConstructionStageDefinition } from "./construction-status.interface";

/**
 * The fixed 28-stage construction checklist shared by the API, the admin
 * stage editor and the public progress page.
 */
export const CONSTRUCTION_STAGES: readonly TConstructionStageDefinition[] = [
  { id: 1, name: { en: "Pile Work", bn: "পাইল ওয়ার্ক" } },
  { id: 2, name: { en: "Grade Beam Work", bn: "গ্রেড বিম ওয়ার্ক" } },
  { id: 3, name: { en: "Earth Cutting Work", bn: "আর্থ কাটিং ওয়ার্ক" } },
  { id: 4, name: { en: "Pile Cap Casting", bn: "পাইল ক্যাপ কাস্টিং" } },
  { id: 5, name: { en: "Superstructure Work", bn: "সুপারস্ট্রাকচার ওয়ার্ক" } },
  { id: 6, name: { en: "Panel Work & Block Work", bn: "প্যানেল ওয়ার্ক ও ব্লক ওয়ার্ক" } },
  { id: 7, name: { en: "Electrical Conduit Work", bn: "ইলেকট্রিক্যাল কনডুইট ওয়ার্ক" } },
  { id: 8, name: { en: "Door Frame Fitting Work", bn: "দরজার ফ্রেম ফিটিং ওয়ার্ক" } },
  { id: 9, name: { en: "Sanitary & Plumbing Line Work", bn: "স্যানিটারি ও প্লাম্বিং লাইন ওয়ার্ক" } },
  { id: 10, name: { en: "Internal Plastering Work", bn: "ইন্টারনাল প্লাস্টারিং ওয়ার্ক" } },
  {
    id: 11,
    name: {
      en: "Electrical Cable Wiring Work",
      bn: "ইলেকট্রিক্যাল কেবল ওয়্যারিং ওয়ার্ক",
    },
  },
  { id: 12, name: { en: "Wall Tiles Work", bn: "ওয়াল টাইলস ওয়ার্ক" } },
  {
    id: 13,
    name: {
      en: "Common Sanitary & Plumbing Work",
      bn: "কমন স্যানিটারি ও প্লাম্বিং ওয়ার্ক",
    },
  },
  {
    id: 14,
    name: {
      en: "External Plastering Work",
      bn: "এক্সটার্নাল প্লাস্টারিং ওয়ার্ক",
    },
  },
  { id: 15, name: { en: "Floor Tiles Work", bn: "ফ্লোর টাইলস ওয়ার্ক" } },
  { id: 16, name: { en: "L.C.C. Work", bn: "এল.সি.সি. ওয়ার্ক" } },
  { id: 17, name: { en: "Grill & Railing Work", bn: "গ্রিল ও রেলিং ওয়ার্ক" } },
  {
    id: 18,
    name: {
      en: "Internal Painting & Polishing Work",
      bn: "ইন্টারনাল পেইন্টিং ও পলিশিং ওয়ার্ক",
    },
  },
  {
    id: 19,
    name: {
      en: "Switch & Socket Fitting Work",
      bn: "সুইচ ও সকেট ফিটিং ওয়ার্ক",
    },
  },
  {
    id: 20,
    name: { en: "External Painting Work", bn: "এক্সটার্নাল পেইন্টিং ওয়ার্ক" },
  },
  { id: 21, name: { en: "Door Shutter Work", bn: "ডোর শাটার ওয়ার্ক" } },
  {
    id: 22,
    name: { en: "Aluminium & Glazing Work", bn: "অ্যালুমিনিয়াম ও গ্ল্যাজিং ওয়ার্ক" },
  },
  {
    id: 23,
    name: {
      en: "Tile Pointing & Marble Finishing Work",
      bn: "টাইল পয়েন্টিং ও মার্বেল ফিনিশিং ওয়ার্ক",
    },
  },
  {
    id: 24,
    name: {
      en: "Commode, Basin & CP Fittings Installation",
      bn: "কমোড, বেসিন ও সি.পি. ফিটিংস ইনস্টলেশন",
    },
  },
  {
    id: 25,
    name: {
      en: "Lift, Generator, Substation & Solar Work",
      bn: "লিফট, জেনারেটর, সাবস্টেশন ও সোলার ওয়ার্ক",
    },
  },
  {
    id: 26,
    name: {
      en: "Boundary Wall & Ground Floor Development",
      bn: "বাউন্ডারি ওয়াল ও গ্রাউন্ড ফ্লোর ডেভেলপমেন্ট",
    },
  },
  { id: 27, name: { en: "Rooftop Finishing Work", bn: "রুফটপ ফিনিশিং ওয়ার্ক" } },
  { id: 28, name: { en: "Rooftop Gardening Work", bn: "রুফটপ গার্ডেনিং ওয়ার্ক" } },
];

export const CONSTRUCTION_STAGE_COUNT = CONSTRUCTION_STAGES.length;
