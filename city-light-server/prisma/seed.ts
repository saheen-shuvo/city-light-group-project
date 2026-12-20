import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";
import { AdminStatus, Role } from "./generated/prisma/enums";

const ADMIN_NAME = process.env.ADMIN_NAME ?? "Super Admin";
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL ?? "admin@citylight.com").trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "Admin@123456";

const AMENITIES = [
	{ name: "Parking", slug: "parking" },
	{ name: "Lift", slug: "lift" },
	{ name: "Generator Backup", slug: "generator-backup" },
	{ name: "24/7 Security", slug: "24-7-security" },
	{ name: "CCTV Surveillance", slug: "cctv-surveillance" },
	{ name: "Intercom", slug: "intercom" },
	{ name: "Reserve Water Supply", slug: "reserve-water-supply" },
	{ name: "Rooftop Terrace", slug: "rooftop-terrace" },
	{ name: "Community Hall", slug: "community-hall" },
	{ name: "Landscaped Garden", slug: "landscaped-garden" },
	{ name: "Gymnasium", slug: "gymnasium" },
	{ name: "Fire Safety System", slug: "fire-safety-system" },
];

const seedAmenities = async () => {
	for (const amenity of AMENITIES) {
		await prisma.amenity.upsert({
			where: { slug: amenity.slug },
			update: { name: amenity.name },
			create: amenity,
		});
	}

	console.log(`Amenities seeded successfully (${AMENITIES.length})`);
};

const seedAdmin = async () => {
	const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

	const admin = await prisma.admin.upsert({
		where: { email: ADMIN_EMAIL },
		// Password is only set on create, so re-running the seed never
		// overwrites a password you changed later.
		update: {
			name: ADMIN_NAME,
			role: Role.ADMIN,
			status: AdminStatus.ACTIVE,
			isVerified: true,
		},
		create: {
			name: ADMIN_NAME,
			email: ADMIN_EMAIL,
			password: hashedPassword,
			role: Role.ADMIN,
			status: AdminStatus.ACTIVE,
			isVerified: true,
		},
	});

	console.log("Admin seeded successfully");
	console.log(`  email    : ${admin.email}`);
	console.log(`  password : ${ADMIN_PASSWORD}`);
	console.log(`  role     : ${admin.role}`);
	console.log(`  status   : ${admin.status}`);
};

Promise.all([seedAdmin(), seedAmenities()])
	.catch((error) => {
		console.error("Seeding failed:", error);
		process.exitCode = 1;
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
