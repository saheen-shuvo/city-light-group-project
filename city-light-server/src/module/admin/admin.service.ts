import { Prisma } from "../../../prisma/generated/prisma/client";
import {
	PropertyStatus,
	PropertyType,
} from "../../../prisma/generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { parsePagination } from "../../utils/pagination";
import type { TAdminPropertyQuery } from "./admin.interface";

const toBoolean = (value?: string | boolean) => {
	if (value === undefined) {
		return undefined;
	}

	if (typeof value === "boolean") {
		return value;
	}

	if (value === "true") {
		return true;
	}

	if (value === "false") {
		return false;
	}

	return undefined;
};

const getAllPropertiesFromDB = async (query: TAdminPropertyQuery = {}) => {
	const { page, limit, skip } = parsePagination(query.page, query.limit);
	const term = query.search?.trim();

	const type = Object.values(PropertyType).includes(query.type as PropertyType)
		? (query.type as PropertyType)
		: undefined;

	const status = Object.values(PropertyStatus).includes(query.status as PropertyStatus)
		? (query.status as PropertyStatus)
		: undefined;

	const isFeatured = toBoolean(query.isFeatured);
	const isPublished = toBoolean(query.isPublished);

	const where: Prisma.PropertyWhereInput = {
		...(type && { type }),
		...(status && { status }),
		...(query.categoryId && { categoryId: query.categoryId }),
		...(query.locationId && { locationId: query.locationId }),
		...(isFeatured !== undefined && { isFeatured }),
		...(isPublished !== undefined && { isPublished }),
		...(term && {
			OR: [
				{ title: { contains: term, mode: "insensitive" as const } },
				{ slug: { contains: term, mode: "insensitive" as const } },
				{ description: { contains: term, mode: "insensitive" as const } },
				{ address: { contains: term, mode: "insensitive" as const } },
			],
		}),
	};

	const [properties, total] = await Promise.all([
		prisma.property.findMany({
			where,
			include: {
				category: {
					select: { id: true, name: true, slug: true },
				},
				location: {
					select: { id: true, name: true, slug: true, city: true, area: true },
				},
			},
			orderBy: { createdAt: "desc" },
			skip,
			take: limit,
		}),
		prisma.property.count({ where }),
	]);

	return {
		properties,
		meta: {
			page,
			limit,
			total,
			totalPages: Math.ceil(total / limit),
		},
	};
};

export const adminService = {
	getAllPropertiesFromDB,
};
