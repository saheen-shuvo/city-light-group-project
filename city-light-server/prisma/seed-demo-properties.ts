/**
 * Seeds a small set of demo properties (plus the categories, locations and
 * amenities they need) so the public and admin property pages have realistic
 * content to display.
 *
 * Run with:  npm run seed:properties
 *
 * Safe to re-run: categories, locations, amenities and properties are upserted
 * by their unique slug, and each demo property's amenity links are refreshed.
 */

import "dotenv/config";
import { prisma } from "../src/lib/prisma";
import { buildPropertySlug } from "../src/utils/slug";
import { PropertyStatus, PropertyType } from "./generated/prisma/enums";

const CATEGORIES = [
	{
		name: "Apartments",
		slug: "apartments",
		description: "Ready and under-construction apartment homes.",
	},
	{
		name: "Duplex & Villa",
		slug: "duplex-villa",
		description: "Spacious family homes and duplex residences.",
	},
	{
		name: "Office Space",
		slug: "office-space",
		description: "Commercial floors and office suites.",
	},
	{
		name: "Retail Showroom",
		slug: "retail-showroom",
		description: "Street-facing retail and showroom spaces.",
	},
	{
		name: "Residential Plot",
		slug: "residential-plot",
		description: "Ready-to-build residential land plots.",
	},
];

const LOCATIONS = [
	{ name: "Gulshan 2", slug: "gulshan-2", area: "Gulshan", city: "Dhaka" },
	{ name: "Pallabi", slug: "pallabi", area: "Mirpur", city: "Dhaka" },
	{ name: "Banani", slug: "banani", area: "Banani", city: "Dhaka" },
	{ name: "Dhanmondi", slug: "dhanmondi", area: "Dhanmondi", city: "Dhaka" },
	{ name: "Uttara Sector 7", slug: "uttara-sector-7", area: "Uttara", city: "Dhaka" },
	{
		name: "Bashundhara R/A",
		slug: "bashundhara-ra",
		area: "Bashundhara",
		city: "Dhaka",
	},
	{
		name: "Purbachal New Town",
		slug: "purbachal-new-town",
		area: "Purbachal",
		city: "Dhaka",
	},
];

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

const image = (filename: string) => `/images/property/${filename}`;

type DemoProperty = {
	title: string;
	description: string;
	type: PropertyType;
	status: PropertyStatus;
	categorySlug: string;
	locationSlug: string;
	price: number;
	area: number;
	bedrooms: number | null;
	bathrooms: number | null;
	address: string;
	designConsultant: string | null;
	completionDate: string | null;
	landArea: number | null;
	landAreaUnit: string;
	buildingCount: number | null;
	totalFloors: number | null;
	buildingStructure: string | null;
	basementArea: number | null;
	parkingCount: number | null;
	liftCount: number | null;
	staircaseCount: number | null;
	unitsPerFloor: number | null;
	totalUnits: number | null;
	images: string[];
	isFeatured: boolean;
	isPublished: boolean;
	amenities: string[];
};

const PROPERTIES: DemoProperty[] = [
	{
		title: "Gulshan Heights Apartment",
		description:
			"A completed 10-storey residential building in the heart of Gulshan 2, offering spacious 3-bedroom homes with panoramic city views, a rooftop terrace, gymnasium and full backup facilities. Every apartment is finished with imported tiles, modern kitchen fittings and dedicated parking.",
		type: PropertyType.RESIDENTIAL,
		status: PropertyStatus.COMPLETED,
		categorySlug: "apartments",
		locationSlug: "gulshan-2",
		price: 18500000,
		area: 1850,
		bedrooms: 3,
		bathrooms: 3,
		address: "Plot 12, Road 35, Gulshan 2, Dhaka 1212",
		designConsultant: "Arcade Architects Ltd.",
		completionDate: "2024-11-15",
		landArea: 8.5,
		landAreaUnit: "KATHA",
		buildingCount: 1,
		totalFloors: 10,
		buildingStructure: "RCC frame structure",
		basementArea: 4500,
		parkingCount: 20,
		liftCount: 2,
		staircaseCount: 2,
		unitsPerFloor: 2,
		totalUnits: 18,
		images: [
			image("1797743995964-6f4b48778b2f20eb.webp"),
			image("1797744007835-c341e3575340a557.webp"),
			image("1797744008575-5a73655748fd3f38.webp"),
			image("1797744009391-173873790ccb8387.webp"),
		],
		isFeatured: true,
		isPublished: true,
		amenities: [
			"parking",
			"lift",
			"generator-backup",
			"24-7-security",
			"cctv-surveillance",
			"intercom",
			"reserve-water-supply",
			"rooftop-terrace",
			"gymnasium",
			"fire-safety-system",
		],
	},
	{
		title: "Mirpur Green Residence",
		description:
			"An ongoing 8-storey apartment project in Pallabi, Mirpur, designed for comfortable family living. The building features efficient 3-bedroom layouts, a landscaped entrance, reserve water supply and dedicated parking, with handover scheduled for 2027.",
		type: PropertyType.RESIDENTIAL,
		status: PropertyStatus.ONGOING,
		categorySlug: "apartments",
		locationSlug: "pallabi",
		price: 7800000,
		area: 1250,
		bedrooms: 3,
		bathrooms: 2,
		address: "Plot 7, Main Road, Pallabi, Mirpur, Dhaka 1216",
		designConsultant: "City Light Design Studio",
		completionDate: "2027-06-30",
		landArea: 5,
		landAreaUnit: "KATHA",
		buildingCount: 1,
		totalFloors: 8,
		buildingStructure: "RCC frame structure",
		basementArea: 2200,
		parkingCount: 12,
		liftCount: 1,
		staircaseCount: 1,
		unitsPerFloor: 2,
		totalUnits: 14,
		images: [
			image("1797742707457-77b8ed14fa21b9c8.jpg"),
			image("1797742717006-1f5837fbb2c8bcb0.jpg"),
			image("1797742717795-5f5b430cfa35147f.jpg"),
			image("1797742762084-38c3535d3bde214a.jpg"),
		],
		isFeatured: true,
		isPublished: true,
		amenities: [
			"parking",
			"lift",
			"generator-backup",
			"24-7-security",
			"cctv-surveillance",
			"reserve-water-supply",
			"landscaped-garden",
			"fire-safety-system",
		],
	},
	{
		title: "Banani Lakeview Commercial",
		description:
			"A completed commercial building on Road 11, Banani with modern glass-fronted office floors, high-speed lift access, generator backup and basement parking. Suitable for corporate offices, banks and technology companies seeking a prestigious address.",
		type: PropertyType.COMMERCIAL,
		status: PropertyStatus.COMPLETED,
		categorySlug: "office-space",
		locationSlug: "banani",
		price: 32000000,
		area: 3200,
		bedrooms: null,
		bathrooms: 4,
		address: "House 45, Road 11, Banani, Dhaka 1213",
		designConsultant: "Vertex Design Studio",
		completionDate: "2025-03-20",
		landArea: 10,
		landAreaUnit: "KATHA",
		buildingCount: 1,
		totalFloors: 9,
		buildingStructure: "RCC frame with glass facade",
		basementArea: 6000,
		parkingCount: 24,
		liftCount: 3,
		staircaseCount: 2,
		unitsPerFloor: 2,
		totalUnits: 12,
		images: [
			image("1797743793036-88b1a813dbe73dbc.jpg"),
			image("1797743799369-8eff6ec25b1fc7c6.jpg"),
			image("1797743800131-4e38ed35448abbab.jpg"),
			image("1797743800918-56a505f4124bd819.jpg"),
		],
		isFeatured: true,
		isPublished: true,
		amenities: [
			"parking",
			"lift",
			"generator-backup",
			"24-7-security",
			"cctv-surveillance",
			"fire-safety-system",
		],
	},
	{
		title: "Dhanmondi Terrace Homes",
		description:
			"An upcoming boutique duplex residence in Dhanmondi with only four large family homes across four floors. Each home includes four bedrooms, a private terrace, dedicated parking and elegant contemporary finishes, ideal for families looking for privacy in a central location.",
		type: PropertyType.RESIDENTIAL,
		status: PropertyStatus.UPCOMING,
		categorySlug: "duplex-villa",
		locationSlug: "dhanmondi",
		price: 24000000,
		area: 2700,
		bedrooms: 4,
		bathrooms: 4,
		address: "Plot 22, Road 8, Dhanmondi, Dhaka 1205",
		designConsultant: "Naksha Consultants",
		completionDate: "2028-03-31",
		landArea: 7.5,
		landAreaUnit: "KATHA",
		buildingCount: 1,
		totalFloors: 4,
		buildingStructure: "RCC frame structure",
		basementArea: 1800,
		parkingCount: 8,
		liftCount: 1,
		staircaseCount: 1,
		unitsPerFloor: 1,
		totalUnits: 4,
		images: [
			image("1797745653756-7702fc397f2b5bb2.webp"),
			image("1797745658194-0ffa8df5d1238c9b.webp"),
			image("1797925905745-220b443c7bf57435.jpg"),
		],
		isFeatured: false,
		isPublished: true,
		amenities: [
			"parking",
			"lift",
			"generator-backup",
			"24-7-security",
			"reserve-water-supply",
			"landscaped-garden",
			"fire-safety-system",
		],
	},
	{
		title: "Uttara Sector 7 Residential Plot",
		description:
			"A corner residential plot in Uttara Sector 7 with clear title documents, wide road access and all utility connections available. An excellent opportunity to build a family home or a small apartment project in a well-established, planned neighbourhood.",
		type: PropertyType.LAND,
		status: PropertyStatus.UPCOMING,
		categorySlug: "residential-plot",
		locationSlug: "uttara-sector-7",
		price: 9500000,
		area: 5,
		bedrooms: null,
		bathrooms: null,
		address: "Plot 18, Road 12, Sector 7, Uttara, Dhaka 1230",
		designConsultant: null,
		completionDate: null,
		landArea: 5,
		landAreaUnit: "KATHA",
		buildingCount: null,
		totalFloors: null,
		buildingStructure: null,
		basementArea: null,
		parkingCount: null,
		liftCount: null,
		staircaseCount: null,
		unitsPerFloor: null,
		totalUnits: null,
		images: [
			image("1797911214163-06b1f44f641b14ca.webp"),
			image("1797911227716-68a9b9155cebad96.webp"),
			image("1797911228498-eca160c5bfaf3cd3.webp"),
			image("1797911229290-4063e1032fcbbece.webp"),
		],
		isFeatured: false,
		isPublished: true,
		amenities: ["24-7-security", "reserve-water-supply", "landscaped-garden"],
	},
	{
		title: "Bashundhara Riverview Apartments",
		description:
			"An ongoing 12-storey apartment development in Bashundhara R/A with bright 3-bedroom units, two lifts per block, generous parking and family-friendly shared spaces. The project offers easy access to schools, hospitals and the main arterial road.",
		type: PropertyType.RESIDENTIAL,
		status: PropertyStatus.ONGOING,
		categorySlug: "apartments",
		locationSlug: "bashundhara-ra",
		price: 11200000,
		area: 1550,
		bedrooms: 3,
		bathrooms: 3,
		address: "Block C, Plot 30, Bashundhara R/A, Dhaka 1229",
		designConsultant: "Urban Axis Architects",
		completionDate: "2027-12-31",
		landArea: 6,
		landAreaUnit: "KATHA",
		buildingCount: 1,
		totalFloors: 12,
		buildingStructure: "RCC frame structure",
		basementArea: 3800,
		parkingCount: 25,
		liftCount: 2,
		staircaseCount: 2,
		unitsPerFloor: 2,
		totalUnits: 22,
		images: [
			image("1797911244162-5268e16a9725ca61.webp"),
			image("1797911268705-c45e092b568317ee.webp"),
			image("1797911278141-4b9845b07c294b2e.webp"),
			image("1797911278958-ccf193aac8ee6ba9.webp"),
		],
		isFeatured: false,
		isPublished: true,
		amenities: [
			"parking",
			"lift",
			"generator-backup",
			"24-7-security",
			"cctv-surveillance",
			"intercom",
			"reserve-water-supply",
			"community-hall",
			"landscaped-garden",
			"fire-safety-system",
		],
	},
	{
		title: "Purbachal City Retail Showroom",
		description:
			"An upcoming retail showroom building in Purbachal New Town with double-height display space, wide frontage and convenient customer parking. Designed for brands, banks and service outlets looking to establish a presence in a fast-growing planned city.",
		type: PropertyType.COMMERCIAL,
		status: PropertyStatus.UPCOMING,
		categorySlug: "retail-showroom",
		locationSlug: "purbachal-new-town",
		price: 14500000,
		area: 2100,
		bedrooms: null,
		bathrooms: 2,
		address: "Kadamtali, Purbachal New Town, Dhaka",
		designConsultant: "Urban Axis Architects",
		completionDate: "2028-09-30",
		landArea: 4.5,
		landAreaUnit: "KATHA",
		buildingCount: 1,
		totalFloors: 5,
		buildingStructure: "RCC frame structure",
		basementArea: 1500,
		parkingCount: 10,
		liftCount: 2,
		staircaseCount: 2,
		unitsPerFloor: 2,
		totalUnits: 8,
		images: [
			image("1797911279775-6c6591e29e9040cd.webp"),
			image("1797911293634-2bb8364983edea4f.webp"),
			image("1797911299547-9eda514b826c3d1c.webp"),
			image("1797911300319-c483e93be319bb7e.webp"),
			image("1797911301084-7464da7a5a4a82f8.webp"),
			image("1798359127864-552028008ea554c5.webp"),
			image("1798359140963-4e0c0e378a38b2ef.webp"),
		],
		isFeatured: false,
		isPublished: true,
		amenities: [
			"parking",
			"lift",
			"generator-backup",
			"24-7-security",
			"cctv-surveillance",
			"fire-safety-system",
		],
	},
];

const seedCategories = async () => {
	const ids = new Map<string, string>();

	for (const category of CATEGORIES) {
		const row = await prisma.category.upsert({
			where: { slug: category.slug },
			update: {
				name: category.name,
				description: category.description,
				isActive: true,
			},
			create: { ...category, isActive: true },
		});

		ids.set(row.slug, row.id);
	}

	return ids;
};

const seedLocations = async () => {
	const rows = new Map<string, { id: string; name: string; area: string | null; city: string | null }>();

	for (const location of LOCATIONS) {
		const row = await prisma.location.upsert({
			where: { slug: location.slug },
			update: {
				name: location.name,
				area: location.area,
				city: location.city,
			},
			create: location,
		});

		rows.set(row.slug, row);
	}

	return rows;
};

const seedAmenities = async () => {
	const ids = new Map<string, string>();

	for (const amenity of AMENITIES) {
		const row = await prisma.amenity.upsert({
			where: { slug: amenity.slug },
			update: { name: amenity.name },
			create: amenity,
		});

		ids.set(row.slug, row.id);
	}

	return ids;
};

const seedProperties = async (
	categoryIds: Map<string, string>,
	locations: Map<string, { id: string; name: string; area: string | null; city: string | null }>,
	amenityIds: Map<string, string>,
) => {
	for (const property of PROPERTIES) {
		const categoryId = categoryIds.get(property.categorySlug);
		const location = locations.get(property.locationSlug);

		if (!categoryId || !location) {
			throw new Error(
				`Missing category or location for demo property "${property.title}".`,
			);
		}

		const slug = buildPropertySlug({
			title: property.title,
			area: location.area,
			locationName: location.name,
			city: location.city,
		});

		const scalarData = {
			title: property.title,
			description: property.description,
			type: property.type,
			status: property.status,
			categoryId,
			locationId: location.id,
			price: property.price,
			area: property.area,
			bedrooms: property.bedrooms,
			bathrooms: property.bathrooms,
			address: property.address,
			designConsultant: property.designConsultant,
			completionDate: property.completionDate
				? new Date(`${property.completionDate}T00:00:00.000Z`)
				: null,
			landArea: property.landArea,
			landAreaUnit: property.landAreaUnit,
			buildingCount: property.buildingCount,
			totalFloors: property.totalFloors,
			buildingStructure: property.buildingStructure,
			basementArea: property.basementArea,
			parkingCount: property.parkingCount,
			liftCount: property.liftCount,
			staircaseCount: property.staircaseCount,
			unitsPerFloor: property.unitsPerFloor,
			totalUnits: property.totalUnits,
			images: property.images,
			isFeatured: property.isFeatured,
			isPublished: property.isPublished,
		};

		const row = await prisma.property.upsert({
			where: { slug },
			update: scalarData,
			create: { ...scalarData, slug },
		});

		const linkedAmenityIds = property.amenities
			.map((amenitySlug) => amenityIds.get(amenitySlug))
			.filter((id): id is string => Boolean(id));

		await prisma.$transaction(async (tx) => {
			await tx.propertyAmenity.deleteMany({ where: { propertyId: row.id } });

			if (linkedAmenityIds.length > 0) {
				await tx.propertyAmenity.createMany({
					data: linkedAmenityIds.map((amenityId) => ({
						propertyId: row.id,
						amenityId,
					})),
					skipDuplicates: true,
				});
			}
		});

		console.log(`  ✓ ${row.title} (${row.slug})`);
	}
};

const main = async () => {
	const [categoryIds, locations, amenityIds] = await Promise.all([
		seedCategories(),
		seedLocations(),
		seedAmenities(),
	]);

	console.log(
		`Seeded ${categoryIds.size} categories, ${locations.size} locations and ${amenityIds.size} amenities.`,
	);

	await seedProperties(categoryIds, locations, amenityIds);
	console.log(`Demo properties seeded successfully (${PROPERTIES.length}).`);
};

main()
	.catch((error) => {
		console.error("Demo property seeding failed:", error);
		process.exitCode = 1;
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
