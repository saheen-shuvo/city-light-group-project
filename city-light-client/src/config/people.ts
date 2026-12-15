/**
 * People shown on the About page: the Chairman, the leadership team and the
 * employee directory.
 *
 * The backend has no people/employee model yet (see
 * `city-light-server/prisma/schema`: Admin, User, Category, Location, Property),
 * so nothing here is fetched. Names and photos are never invented: `name` is the
 * literal placeholder "Full Name" until the company supplies the real details,
 * and every contact field stays empty until a *public* company contact exists.
 *
 * Speeches are official company content and live in `messages/{locale}.json`
 * under `aboutPage.chairman.speech` and `aboutPage.leadership.speeches`, keyed
 * by role. Positions with no supplied speech render a neutral placeholder
 * instead of invented copy.
 *
 * Portraits live in `public/images/about/`. The files there today are
 * AI-generated demo placeholders — replace them with the company's real
 * photographs (same file names, or point `image` elsewhere). Set `image` to
 * null and the component renders a monogram placeholder.
 */

export type PersonImage = string | null;

export type ChairmanProfile = {
  name: string;
  role: "chairman";
  image: PersonImage;
  /**
   * Optional transparent signature image (e.g. `/images/about/signature.png`).
   * When null no signature block is rendered at all.
   */
  signatureImage: PersonImage;
};

export type LeadershipRole =
  | "managingDirector"
  | "seniorDirector"
  | "director";

export type LeadershipProfile = {
  id: string;
  role: LeadershipRole;
  name: string;
  image: PersonImage;
  /** Only ever a public company address, e.g. `info@` — never a personal one. */
  email: string;
  /** Only a published office line. Leave empty for private numbers. */
  phone: string;
  linkedin: string;
};

export type Employee = {
  id: string;
  name: string;
  /** Job title, stored as the backend would return it (not translated). */
  designation: string;
  department: string;
  /** Published office line only. `null` hides the row entirely. */
  phone: string | null;
  image: PersonImage;
  /** Renders as a wider, image-led tile in the directory grid. */
  feature?: boolean;
};

export const chairmanProfile: ChairmanProfile = {
  name: "Full Name",
  role: "chairman",
  image: "/images/about/chairman.jpg",
  signatureImage: null,
};

/**
 * Stacked in this order — the Managing Director card comes first, then the
 * Senior Director and the Director. No additional director is listed because
 * the company data available to this project does not include one.
 */
export const leadershipProfiles: LeadershipProfile[] = [
  {
    id: "managing-director",
    role: "managingDirector",
    name: "Full Name",
    image: "/images/about/managing-director.jpg",
    email: "",
    phone: "",
    linkedin: "",
  },
  {
    id: "senior-director",
    role: "seniorDirector",
    name: "Full Name",
    image: "/images/about/senior-director.jpg",
    email: "",
    phone: "",
    linkedin: "",
  },
  {
    id: "director",
    role: "director",
    name: "Full Name",
    image: "/images/about/director.jpg",
    email: "",
    phone: "",
    linkedin: "",
  },
];

/**
 * Employee directory. Designations and departments are generic roles, not
 * invented people; `name` stays the placeholder "Full Name" and every phone
 * number is null until a public office line is confirmed.
 */
export const employees: Employee[] = [
  {
    id: "employee-01",
    name: "Full Name",
    designation: "Head of Sales",
    department: "Sales",
    phone: null,
    image: "/images/about/team-sales.jpg",
    feature: true,
  },
  { id: "employee-02", name: "Full Name", designation: "Sales Executive", department: "Sales", phone: null, image: null },
  { id: "employee-03", name: "Full Name", designation: "Customer Care Officer", department: "Customer Care", phone: null, image: null },
  { id: "employee-04", name: "Full Name", designation: "Project Engineer", department: "Engineering", phone: null, image: null },
  { id: "employee-05", name: "Full Name", designation: "Site Supervisor", department: "Construction", phone: null, image: null },
  { id: "employee-06", name: "Full Name", designation: "Architect", department: "Design", phone: null, image: null },
  {
    id: "employee-07",
    name: "Full Name",
    designation: "Interior Designer",
    department: "Design",
    phone: null,
    image: "/images/about/team-design.jpg",
    feature: true,
  },
  { id: "employee-08", name: "Full Name", designation: "Quantity Surveyor", department: "Procurement", phone: null, image: null },
  { id: "employee-09", name: "Full Name", designation: "Accounts Officer", department: "Finance", phone: null, image: null },
  { id: "employee-10", name: "Full Name", designation: "Legal Advisor", department: "Legal", phone: null, image: null },
  { id: "employee-11", name: "Full Name", designation: "Marketing Executive", department: "Marketing", phone: null, image: null },
  {
    id: "employee-12",
    name: "Full Name",
    designation: "Operations Manager",
    department: "Operations",
    phone: null,
    image: "/images/about/team-operations.jpg",
    feature: true,
  },
  { id: "employee-13", name: "Full Name", designation: "Quality Inspector", department: "Quality", phone: null, image: null },
  { id: "employee-14", name: "Full Name", designation: "Handover Coordinator", department: "Handover", phone: null, image: null },
  { id: "employee-15", name: "Full Name", designation: "HR & Admin Officer", department: "People & Admin", phone: null, image: null },
];
