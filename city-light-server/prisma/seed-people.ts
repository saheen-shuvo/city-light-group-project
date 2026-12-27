/**
 * Seeds the company profile and the people directory (chairman, directors,
 * employees) that previously existed only in the frontend.
 *
 * Source of the current values:
 *   - `city-light-client/lib/people.ts`      (names, positions, employee IDs)
 *   - `city-light-client/messages/en.json`   (company facts, contact info)
 *
 * Run with:  npm run seed:people
 *
 * Safe to re-run: every write is an `upsert` on `slug`, so existing rows are
 * updated in place and nothing is deleted or reset.
 *
 * ⚠ Anything you still need to supply is written as a value starting with
 *   "PLACEHOLDER:" instead of invented data. The script prints every
 *   placeholder it used at the end of the run.
 */

import "dotenv/config";
import { prisma } from "../src/lib/prisma";
import { DepartmentName, PersonKind } from "./generated/prisma/enums";

// ---------------------------------------------------------------------------
// Placeholder helper
// ---------------------------------------------------------------------------

const PLACEHOLDERS_USED: string[] = [];

/** Marks a field the company has not supplied yet. Never use invented data. */
const placeholder = (label: string) => {
  const value = `PLACEHOLDER: ${label}`;
  PLACEHOLDERS_USED.push(label);
  return value;
};

// ---------------------------------------------------------------------------
// Company profile (single row)
// ---------------------------------------------------------------------------

const COMPANY_SLUG = "city-light-properties";

const companyProfile = {
	slug: COMPANY_SLUG,
	name: "City Light Properties Limited",
	legalName: "City Light Properties Limited",
	motto: "Affordable Home Solution",
	vision: "Turning desires into reality",
	establishedYear: 2004,
	about: placeholder("company introduction / overview text"),
	address:
		"City Light Square, City Light Properties Limited, 108, North Kalshi, DOHS Main Road, Pallabi, Dhaka 1216",
	email: "citylightpropertiesltd.bd@gmail.com",
	// Published company lines from the contact page.
	phones: ["01778472676", "01910361320", "01910361328"],
	mapUrl: placeholder("Google Maps link for the corporate office"),
	instagramUrl: placeholder("official Instagram profile URL"),
	linkedinUrl: placeholder("official LinkedIn company page URL"),
	isPublic: true,
};

const seedCompanyProfile = async () => {
	await prisma.companyProfile.upsert({
		where: { slug: companyProfile.slug },
		update: companyProfile,
		create: companyProfile,
	});

	console.log("Company profile seeded");
};

// ---------------------------------------------------------------------------
// Chairman
// ---------------------------------------------------------------------------

/**
 * ⚠ The Chairman's name has never been supplied. `lib/people.ts` still renders
 * "Full Name"/"Name to be confirmed", so this row is seeded unpublished and the
 * name is a placeholder. The chairman's speech currently lives in
 * `city-light-client/messages/{locale}.json` -> aboutPage.chairman.speech and
 * has NOT been copied here; add it to `speech` when you approve moving it.
 */
const chairman = {
	slug: "chairman",
	kind: PersonKind.CHAIRMAN,
	name: placeholder("Chairman full name"),
	position: "Chairman",
	department: null,
	employeeId: null,
	bio: placeholder("Chairman short profile") as string | null,
	speech: null as string | null,
	image: "/images/about/chairman.jpg",
	signatureImage: null as string | null,
	email: null as string | null,
	phone: null as string | null,
	linkedin: null as string | null,
	displayOrder: 0,
	// Kept unpublished until the real name is supplied, so nothing placeholder
	// is ever served publicly.
	isPublic: false,
};

const seedChairman = async () => {
	await prisma.person.upsert({
		where: { slug: chairman.slug },
		update: chairman,
		create: chairman,
	});

	console.log("Chairman seeded (unpublished placeholder)");
};

// ---------------------------------------------------------------------------
// Leadership team
// ---------------------------------------------------------------------------

/**
 * Slugs match the `id` values in `lib/people.ts` and the speech keys under
 * `messages/{locale}.json` -> aboutPage.leadership.speeches.
 * Contact fields stay null: no public leadership contact exists yet.
 */
const directors = [
	{
		slug: "managing-director",
		name: "MD SHOFIQUL ISLAM",
		position: "Managing Director",
		image: "/images/about/MD SHOFIQUL ISLAM.webp",
		displayOrder: 1,
	},
	{
		slug: "senior-director",
		name: "MD ABDUL ALIM",
		position: "Senior Director",
		image: "/images/about/MD ABDUL ALIM.webp",
		displayOrder: 2,
	},
	{
		slug: "director",
		name: "MD SANOWAR HOSSAIN",
		position: "Director",
		image: "/images/about/Sanorwar_MD.webp",
		displayOrder: 3,
	},
].map((director) => ({
	...director,
	kind: PersonKind.DIRECTOR,
	department: null,
	employeeId: null,
	bio: placeholder(`biography for ${director.position}`) as string | null,
	// Speeches are still in messages/{locale}.json; left null on purpose.
	speech: null as string | null,
	signatureImage: null as string | null,
	email: null as string | null,
	phone: null as string | null,
	linkedin: null as string | null,
	isPublic: true,
}));

const seedDirectors = async () => {
	for (const director of directors) {
		await prisma.person.upsert({
			where: { slug: director.slug },
			update: director,
			create: director,
		});
	}

	console.log(`Leadership seeded (${directors.length})`);
};

// ---------------------------------------------------------------------------
// Employee directory
// ---------------------------------------------------------------------------

type EmployeeSeed = {
	slug: string;
	name: string;
	employeeId: string | null;
	position: string | null;
	department: DepartmentName;
	image: string | null;
};

/**
 * ⚠ Department assignments are PROVISIONAL: the company has not confirmed the
 * mapping (see the note at the top of `lib/people.ts`). They are carried over
 * exactly as the frontend already groups them.
 *
 * ⚠ Phone numbers are all null — no published office line exists for staff.
 */
const employees: EmployeeSeed[] = [
	{ slug: "abduk-hasim", name: "Abdul Hasim", employeeId: "CLPL0225", position: "Driver", department: DepartmentName.STAFF, image: "/images/about/employees/abduk-hasim.webp" },
	{ slug: "abdul-mannan", name: "Abdul Mannan Howlader", employeeId: "CLPL1024113", position: "Land Assistant", department: DepartmentName.FINANCE, image: "/images/about/employees/abdul-mannan.webp" },
	{ slug: "bishnu", name: "Bishnu Podo Mondol", employeeId: "CLPL0118104", position: "Accountant", department: DepartmentName.FINANCE, image: "/images/about/employees/bishnu.webp" },
	{ slug: "engr-sajal", name: "Engr. Sajel Ahmed", employeeId: "CLPL1125116", position: "Project Engineer", department: DepartmentName.FINANCE, image: "/images/about/employees/engr-sajal.webp" },
	{ slug: "faysal", name: "Md. Fayez Uddin (Faysal)", employeeId: "CLPL1024114", position: "Project Engineer", department: DepartmentName.FINANCE, image: "/images/about/employees/faysal.webp" },
	{ slug: "ferdous", name: "Ferdous Ankkon", employeeId: "CLPL0524112", position: "Office Assistant", department: DepartmentName.FINANCE, image: "/images/about/employees/ferdous.webp" },
	{ slug: "hasan-ali", name: "Hasan Ali", employeeId: "CLPL0326", position: "Security guard", department: DepartmentName.STAFF, image: "/images/about/employees/hasan-ali.webp" },
	{ slug: "md-habib", name: "Md. Habibur Rahman", employeeId: "CLPL0324111", position: "Asst. IT", department: DepartmentName.ACCOUNTS, image: "/images/about/employees/md-habib.webp" },
	{ slug: "md-abed-ali", name: "Md. Abed Ali", employeeId: "CLPL0819106", position: "Project Engineer", department: DepartmentName.ACCOUNTS, image: "/images/about/employees/md-abed-ali.webp" },
	{ slug: "md-amzad", name: "Md. Amzad Hossain", employeeId: "CLPL0923110", position: "Manager", department: DepartmentName.ACCOUNTS, image: "/images/about/employees/md-amzad.webp" },
	{ slug: "md-idris-ali", name: "Md. Idris Ali", employeeId: "CLPL0325115", position: "Asst. Accountant", department: DepartmentName.ACCOUNTS, image: "/images/about/employees/md-idris-ali.webp" },
	{ slug: "md-jabed-ali", name: "Md. Jabed Ali Biswas", employeeId: "CLPL0323109", position: "Public Relationship Officer", department: DepartmentName.IT, image: "/images/about/employees/md-jabed-ali.webp" },
	{ slug: "md-kamal-hossain", name: "Md. Kamal Hossain", employeeId: "CLPL0325", position: "Security guard", department: DepartmentName.STAFF, image: "/images/about/employees/md-kamal-hossain.webp" },
	{ slug: "md-khabir", name: "Md. Khabir Shardar", employeeId: "CLPL1222", position: "Security guard", department: DepartmentName.STAFF, image: "/images/about/employees/md-khabir.webp" },
	{ slug: "md-mannan", name: "Md Mannan kha", employeeId: "CLPL0118201", position: "Peon", department: DepartmentName.STAFF, image: "/images/about/employees/md-mannan.webp" },
	{ slug: "md-mozaffar", name: "MD. Mozaffar Hossain", employeeId: "CLPL1224", position: "Security guard", department: DepartmentName.STAFF, image: "/images/about/employees/md-mozaffar.webp" },
	{ slug: "md-nasir-mizhi", name: "Md. Nasir Mizhi", employeeId: "CLPL0824", position: "Security guard", department: DepartmentName.STAFF, image: "/images/about/employees/md-nasir-mizhi.webp" },
	{ slug: "md-raonak", name: "Md. Raonak Alam", employeeId: "CLPL1122107", position: "Asst. Supervisor", department: DepartmentName.STAFF, image: "/images/about/employees/md-raonak.webp" },
	{ slug: "mohammad", name: "MOHAMMAD ALI", employeeId: "CLPL0125", position: "Driver", department: DepartmentName.STAFF, image: "/images/about/employees/mohammad.webp" },
	{ slug: "qaa", name: "Md. Azizul Islam", employeeId: "CLPL0223108", position: "Project Engineer", department: DepartmentName.STAFF, image: "/images/about/employees/qaa.webp" },
	{ slug: "sheikh-shamim", name: "Sheikh Shamim", employeeId: "CLPL0619105", position: "Supervisor", department: DepartmentName.STAFF, image: "/images/about/employees/sheikh-shamim.webp" },
	// ⚠ No employee ID supplied by the company yet.
	{ slug: "mesbah-ul-haq", name: "Mesbah-Ul-Haq", employeeId: null, position: "Engineer", department: DepartmentName.STAFF, image: null },
	{ slug: "sk-kabir-hossain", name: "SK. KABIR HOSSAIN", employeeId: "CLPL0825", position: "Sit Supervision", department: DepartmentName.STAFF, image: null },
];

const seedEmployees = async () => {
	for (const [index, employee] of employees.entries()) {
		const row = {
			...employee,
			kind: PersonKind.EMPLOYEE,
			bio: null as string | null,
			speech: null as string | null,
			signatureImage: null as string | null,
			// ⚠ Placeholder marker only; no image exists for these two employees.
			phone: null as string | null,
			email: null as string | null,
			linkedin: null as string | null,
			displayOrder: index + 1,
			isPublic: true,
		};

		await prisma.person.upsert({
			where: { slug: employee.slug },
			update: row,
			create: row,
		});
	}

	console.log(`Employees seeded (${employees.length})`);
};

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------

async function main() {
	await seedCompanyProfile();
	await seedChairman();
	await seedDirectors();
	await seedEmployees();

	console.log("");
	console.log(`Placeholders written (${PLACEHOLDERS_USED.length}):`);
	for (const label of PLACEHOLDERS_USED) {
		console.log(`  - ${label}`);
	}
}

main()
	.catch((error) => {
		console.error("Seeding people/company failed:", error);
		process.exitCode = 1;
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
