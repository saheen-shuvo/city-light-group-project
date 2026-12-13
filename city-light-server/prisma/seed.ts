import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";
import { AdminStatus, Role } from "./generated/prisma/enums";

const ADMIN_NAME = process.env.ADMIN_NAME ?? "Super Admin";
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL ?? "admin@citylight.com").trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "Admin@123456";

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

seedAdmin()
	.catch((error) => {
		console.error("Seeding failed:", error);
		process.exitCode = 1;
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
