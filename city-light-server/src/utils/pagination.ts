const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

const toPositiveInt = (value: string | number | undefined, fallback: number) => {
  const parsed = typeof value === "number" ? value : Number.parseInt(value ?? "", 10);

  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
};

export const parsePagination = (page?: string | number, limit?: string | number) => {
  const currentPage = toPositiveInt(page, DEFAULT_PAGE);
  const currentLimit = Math.min(toPositiveInt(limit, DEFAULT_LIMIT), MAX_LIMIT);

  return {
    page: currentPage,
    limit: currentLimit,
    skip: (currentPage - 1) * currentLimit,
  };
};
