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
  /** Actual employee ID when supplied by the company. */
  employeeId: string | null;
  /** Job title, stored as the backend would return it (not translated). */
  designation: string | null;
  department: DepartmentId;
  /** Published office line only. `null` hides the row entirely. */
  phone: string | null;
  image: PersonImage;
};

export type DepartmentId = "finance" | "accounts" | "it" | "staff";

export type EmployeeDepartment = {
  id: DepartmentId;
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
 * Employee directory.
 *
 * Names and photographs come from the supplied assets. Employee IDs and
 * positions are not present in the project data, so those fields stay null.
 * Department assignments are provisional: the source data does not provide a
 * department mapping, so the existing directory order is grouped into the
 * requested quotas until the company confirms the mapping.
 */
export const employees: Employee[] = [
  { id: "abduk-hasim", name: "Abduk Hasim", employeeId: null, designation: null, department: "finance", phone: null, image: "/images/about/employees/abduk-hasim.webp" },
  { id: "abdul-mannan", name: "Abdul Mannan", employeeId: null, designation: null, department: "finance", phone: null, image: "/images/about/employees/abdul-mannan.webp" },
  { id: "bishnu", name: "Bishnu", employeeId: null, designation: null, department: "finance", phone: null, image: "/images/about/employees/bishnu.webp" },
  { id: "engr-sajal", name: "Engr. Sajal", employeeId: null, designation: null, department: "finance", phone: null, image: "/images/about/employees/engr-sajal.webp" },
  { id: "faysal", name: "Faysal", employeeId: null, designation: null, department: "finance", phone: null, image: "/images/about/employees/faysal.webp" },
  { id: "ferdous", name: "Ferdous", employeeId: null, designation: null, department: "finance", phone: null, image: "/images/about/employees/ferdous.webp" },
  { id: "hasan-ali", name: "Hasan Ali", employeeId: null, designation: null, department: "accounts", phone: null, image: "/images/about/employees/hasan-ali.webp" },
  { id: "md-habib", name: "Md Habib", employeeId: null, designation: null, department: "accounts", phone: null, image: "/images/about/employees/md-habib.webp" },
  { id: "md-abed-ali", name: "Md. Abed Ali", employeeId: null, designation: null, department: "accounts", phone: null, image: "/images/about/employees/md-abed-ali.webp" },
  { id: "md-amzad", name: "Md. Amzad", employeeId: null, designation: null, department: "accounts", phone: null, image: "/images/about/employees/md-amzad.webp" },
  { id: "md-fayez", name: "Md. Fayez", employeeId: null, designation: null, department: "accounts", phone: null, image: "/images/about/employees/md-fayez.webp" },
  { id: "md-idris-ali", name: "Md. Idris Ali", employeeId: null, designation: null, department: "accounts", phone: null, image: "/images/about/employees/md-idris-ali.webp" },
  { id: "md-jabed-ali", name: "Md. Jabed Ali", employeeId: null, designation: null, department: "it", phone: null, image: "/images/about/employees/md-jabed-ali.webp" },
  { id: "md-kamal-hossain", name: "Md. Kamal Hossain", employeeId: null, designation: null, department: "it", phone: null, image: "/images/about/employees/md-kamal-hossain.webp" },
  { id: "md-khabir", name: "Md. Khabir", employeeId: null, designation: null, department: "it", phone: null, image: "/images/about/employees/md-khabir.webp" },
  { id: "md-mannan", name: "Md. Mannan", employeeId: null, designation: null, department: "it", phone: null, image: "/images/about/employees/md-mannan.webp" },
  { id: "md-mozaffar", name: "Md. Mozaffar", employeeId: null, designation: null, department: "it", phone: null, image: "/images/about/employees/md-mozaffar.webp" },
  { id: "md-nasir-mizhi", name: "Md. Nasir Mizhi", employeeId: null, designation: null, department: "staff", phone: null, image: "/images/about/employees/md-nasir-mizhi.webp" },
  { id: "md-raonak", name: "Md. Raonak", employeeId: null, designation: null, department: "staff", phone: null, image: "/images/about/employees/md-raonak.webp" },
  { id: "mohammad", name: "Mohammad", employeeId: null, designation: null, department: "staff", phone: null, image: "/images/about/employees/mohammad.webp" },
  { id: "qaa", name: "Qaa", employeeId: null, designation: null, department: "staff", phone: null, image: "/images/about/employees/qaa.webp" },
  { id: "sheikh-shamim", name: "Sheikh Shamim", employeeId: null, designation: null, department: "staff", phone: null, image: "/images/about/employees/sheikh-shamim.webp" },
];

const departmentIds: DepartmentId[] = [
  "finance",
  "accounts",
  "it",
  "staff",
];

export const employeeDepartments: EmployeeDepartment[] = departmentIds.map(
  (department) => ({
  id: department,
  employees: employees.filter((employee) => employee.department === department),
  }),
);
