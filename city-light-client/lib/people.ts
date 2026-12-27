/**
 * People shown on the About page: the Chairman, the leadership team and the
 * employee directory.
 *
 * The backend has no people/employee model yet (see
 * `city-light-server/prisma/schema`: Admin, User, Category, Location, Property),
 * so nothing here is fetched. Leadership names and portraits are supplied by
 * the company; every contact field stays empty until a *public* company contact
 * exists.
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
  /** Actual employee ID when supplied by the company. */
  employeeId: string | null;
  /** Job title, stored as the backend would return it (not translated). */
  designation: string | null;
  category: EmployeeCategoryId;
  /** Published office line only. `null` hides the row entirely. */
  phone: string | null;
  image: PersonImage;
};

export type EmployeeCategoryId =
  | "management"
  | "engineering"
  | "finance"
  | "support";

export type EmployeeCategory = {
  id: EmployeeCategoryId;
  employees: Employee[];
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
    name: "MD SHOFIQUL ISLAM",
    image: "/images/about/MD SHOFIQUL ISLAM.webp",
    email: "",
    phone: "",
    linkedin: "",
  },
  {
    id: "senior-director",
    role: "seniorDirector",
    name: "MD ABDUL ALIM",
    image: "/images/about/MD ABDUL ALIM.webp",
    email: "",
    phone: "",
    linkedin: "",
  },
  {
    id: "director",
    role: "director",
    name: "MD SANOWAR HOSSAIN",
    image: "/images/about/Sanorwar_MD.webp",
    email: "",
    phone: "",
    linkedin: "",
  },
];

/**
 * Employee directory.
 *
 * Names, positions, and employee IDs come from the supplied company records.
 * A missing employee ID remains null until the company supplies it.
 * Functional categories follow the company's requested employee grouping.
 */
export const employees: Employee[] = [
  { id: "md-amzad", name: "Md. Amzad Hossain", employeeId: "CLPL0923110", designation: "Manager", category: "management", phone: null, image: "/images/about/employees/md-amzad.webp" },
  { id: "md-jabed-ali", name: "Md. Jabed Ali Biswas", employeeId: "CLPL0323109", designation: "Public Relationship Officer", category: "management", phone: null, image: "/images/about/employees/md-jabed-ali.webp" },
  { id: "abdul-mannan", name: "Abdul Mannan Howlader", employeeId: "CLPL1024113", designation: "Land Assistant", category: "management", phone: null, image: "/images/about/employees/abdul-mannan.webp" },
  { id: "ferdous", name: "Ferdous Ankkon", employeeId: "CLPL0524112", designation: "Office Assistant", category: "management", phone: null, image: "/images/about/employees/ferdous.webp" },

  { id: "mesbah-ul-haq", name: "Mesbah-Ul-Haq", employeeId: null, designation: "Engineer", category: "engineering", phone: null, image: null },
  { id: "engr-sajal", name: "Engr. Sajel Ahmed", employeeId: "CLPL1125116", designation: "Project Engineer", category: "engineering", phone: null, image: "/images/about/employees/engr-sajal.webp" },
  { id: "md-abed-ali", name: "Md. Abed Ali", employeeId: "CLPL0819106", designation: "Project Engineer", category: "engineering", phone: null, image: "/images/about/employees/md-abed-ali.webp" },
  { id: "qaa", name: "Md. Azizul Islam", employeeId: "CLPL0223108", designation: "Project Engineer", category: "engineering", phone: null, image: "/images/about/employees/qaa.webp" },
  { id: "faysal", name: "Md. Fayez Uddin (Faysal)", employeeId: "CLPL1024114", designation: "Project Engineer", category: "engineering", phone: null, image: "/images/about/employees/faysal.webp" },
  { id: "sheikh-shamim", name: "Sheikh Shamim", employeeId: "CLPL0619105", designation: "Supervisor", category: "engineering", phone: null, image: "/images/about/employees/sheikh-shamim.webp" },
  { id: "sk-kabir-hossain", name: "SK. KABIR HOSSAIN", employeeId: "CLPL0825", designation: "Site Supervision", category: "engineering", phone: null, image: null },
  { id: "md-raonak", name: "Md. Raonak Alam", employeeId: "CLPL1122107", designation: "Asst. Supervisor", category: "engineering", phone: null, image: "/images/about/employees/md-raonak.webp" },

  { id: "bishnu", name: "Bishnu Podo Mondol", employeeId: "CLPL0118104", designation: "Accountant", category: "finance", phone: null, image: "/images/about/employees/bishnu.webp" },
  { id: "md-idris-ali", name: "Md. Idris Ali", employeeId: "CLPL0325115", designation: "Asst. Accountant", category: "finance", phone: null, image: "/images/about/employees/md-idris-ali.webp" },
  { id: "md-habib", name: "Md. Habibur Rahman", employeeId: "CLPL0324111", designation: "Asst. IT", category: "finance", phone: null, image: "/images/about/employees/md-habib.webp" },

  { id: "abduk-hasim", name: "Abdul Hasim", employeeId: "CLPL0225", designation: "Driver", category: "support", phone: null, image: "/images/about/employees/abduk-hasim.webp" },
  { id: "mohammad", name: "MOHAMMAD ALI", employeeId: "CLPL0125", designation: "Driver", category: "support", phone: null, image: "/images/about/employees/mohammad.webp" },
  { id: "md-mannan", name: "Md Mannan kha", employeeId: "CLPL0118201", designation: "Peon", category: "support", phone: null, image: "/images/about/employees/md-mannan.webp" },
  { id: "hasan-ali", name: "Hasan Ali", employeeId: "CLPL0326", designation: "Security guard", category: "support", phone: null, image: "/images/about/employees/hasan-ali.webp" },
  { id: "md-kamal-hossain", name: "Md. Kamal Hossain", employeeId: "CLPL0325", designation: "Security guard", category: "support", phone: null, image: "/images/about/employees/md-kamal-hossain.webp" },
  { id: "md-khabir", name: "Md. Khabir Shardar", employeeId: "CLPL1222", designation: "Security guard", category: "support", phone: null, image: "/images/about/employees/md-khabir.webp" },
  { id: "md-mozaffar", name: "MD. Mozaffar Hossain", employeeId: "CLPL1224", designation: "Security guard", category: "support", phone: null, image: "/images/about/employees/md-mozaffar.webp" },
  { id: "md-nasir-mizhi", name: "Md. Nasir Mizhi", employeeId: "CLPL0824", designation: "Security guard", category: "support", phone: null, image: "/images/about/employees/md-nasir-mizhi.webp" },
];

const employeeCategoryIds: EmployeeCategoryId[] = [
  "management",
  "engineering",
  "finance",
  "support",
];

export const employeeCategories: EmployeeCategory[] = employeeCategoryIds.map(
  (category) => ({
    id: category,
    employees: employees.filter((employee) => employee.category === category),
  }),
);
