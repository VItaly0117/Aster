export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export function paginate<T>(items: T[], page: number, pageSize: number): Page<T> {
  const { skip, take, ...window } = resolvePageWindow(items.length, page, pageSize);
  return { items: items.slice(skip, skip + take), ...window };
}

export interface PageWindow {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
  /** Для Prisma: findMany({ skip, take }). */
  skip: number;
  take: number;
}

/**
 * Server-side counterpart of paginate(): the same page normalization, but it returns a
 * skip/take window so the database returns only the requested page (адмін-таблиці).
 */
export function resolvePageWindow(totalItems: number, page: number, pageSize: number): PageWindow {
  if (!Number.isInteger(pageSize) || pageSize <= 0) {
    throw new RangeError("pageSize must be a positive integer");
  }

  const totalPages = Math.ceil(totalItems / pageSize);
  let normalizedPage = Number.isInteger(page) && page >= 1 ? page : 1;
  if (totalItems === 0) {
    normalizedPage = 1;
  } else if (normalizedPage > totalPages) {
    normalizedPage = totalPages;
  }

  return {
    page: normalizedPage,
    pageSize,
    totalItems,
    totalPages,
    hasNext: normalizedPage < totalPages,
    hasPrev: normalizedPage > 1,
    skip: (normalizedPage - 1) * pageSize,
    take: pageSize,
  };
}
