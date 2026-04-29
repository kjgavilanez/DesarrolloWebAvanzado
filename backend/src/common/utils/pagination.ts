export interface PaginationInput {
  page?: number;
  limit?: number;
  defaultLimit?: number;
  maxLimit?: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

const DEFAULT_LIMIT = 20;
const DEFAULT_MAX_LIMIT = 100;

export const normalizePagination = ({
  page,
  limit,
  defaultLimit = DEFAULT_LIMIT,
  maxLimit = DEFAULT_MAX_LIMIT,
}: PaginationInput = {}) => {
  const normalizedPage = Number.isFinite(page ?? NaN) && (page ?? 0) > 0 ? Math.floor(page as number) : 1;
  const requestedLimit = Number.isFinite(limit ?? NaN) && (limit ?? 0) > 0 ? Math.floor(limit as number) : defaultLimit;
  const normalizedLimit = Math.min(requestedLimit, maxLimit);

  return {
    page: normalizedPage,
    limit: normalizedLimit,
    skip: (normalizedPage - 1) * normalizedLimit,
  };
};

export const buildPaginatedResult = <T>(
  items: T[],
  total: number,
  page: number,
  limit: number,
): PaginatedResult<T> => {
  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1 && totalPages > 0,
    },
  };
};