import { prisma } from "../../lib/prisma";
import { parsePagination } from "../../utils/pagination";
import type { TReviewQuery } from "./review.interface";

const getAllReviewsFromDB = async (query: TReviewQuery = {}) => {
  const { page, limit, skip } = parsePagination(query.page, query.limit);

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.review.count(),
  ]);

  return {
    reviews,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const reviewService = {
  getAllReviewsFromDB,
};
