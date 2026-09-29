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
  if (!Number.isInteger(pageSize) || pageSize <= 0) {
    throw new RangeError("pageSize must be a positive integer");
  }

  const totalItems = items.length;
  const totalPages = Math.ceil(totalItems / pageSize);

  let normalizedPage = page;
  if (!Number.isInteger(normalizedPage) || normalizedPage < 1) {
    normalizedPage = 1;
  }

  if (totalItems === 0) {
    normalizedPage = 1;
  } else if (normalizedPage > totalPages) {
    normalizedPage = totalPages;
  }

  const startIndex = (normalizedPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const pageItems = items.slice(startIndex, endIndex);

  return {
    items: pageItems,
    page: normalizedPage,
    pageSize,
    totalItems,
    totalPages,
    hasNext: normalizedPage < totalPages,
    hasPrev: normalizedPage > 1,
  };
}
