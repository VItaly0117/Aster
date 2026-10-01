import type { CourseFilters, CourseSort } from "./catalog";

const DEFAULT_SORT: CourseSort = "newest";

function getFirstParam(value: string | string[] | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  
  return Array.isArray(value) ? value[0] : value;
}

function parseStringFilter(value: string | string[] | undefined): string | undefined {
  const paramValue = getFirstParam(value);
  if (paramValue === undefined) {
    return undefined;
  }
  
  const trimmed = paramValue.trim();
  return trimmed === "" ? undefined : trimmed;
}

function parseTypeFilter(value: string | string[] | undefined): CourseFilters["type"] | undefined {
  const paramValue = getFirstParam(value);
  if (paramValue === "free" || paramValue === "paid") {
    return paramValue;
  }
  
  return undefined;
}

function parseLevelFilter(value: string | string[] | undefined): CourseFilters["level"] | undefined {
  const paramValue = getFirstParam(value)?.toUpperCase();
  if (paramValue === "BEGINNER" || paramValue === "INTERMEDIATE" || paramValue === "ADVANCED") {
    return paramValue;
  }
  
  return undefined;
}

function parseDurationFilter(value: string | string[] | undefined): CourseFilters["durationBucket"] | undefined {
  const paramValue = getFirstParam(value);
  if (paramValue === "under5" || paramValue === "5to20" || paramValue === "over20") {
    return paramValue;
  }
  
  return undefined;
}

function parseRatingFilter(value: string | string[] | undefined): CourseFilters["ratingBucket"] | undefined {
  const paramValue = getFirstParam(value);
  if (paramValue === "9to10" || paramValue === "8to9" || paramValue === "7to8") {
    return paramValue;
  }
  
  return undefined;
}

function parseSortValue(value: string | string[] | undefined): CourseSort {
  const paramValue = getFirstParam(value);
  switch (paramValue) {
    case "popular":
    case "rating":
    case "name":
    case "newest":
    case "price-asc":
    case "price-desc":
      return paramValue;
    default:
      return DEFAULT_SORT;
  }
}

/** Parses raw URL query parameters into strongly typed filters and sort order. */
export function parseCatalogParams(
  params: Record<string, string | string[] | undefined>,
): { filters: CourseFilters; sort: CourseSort } {
  const filters: CourseFilters = {};

  const search = parseStringFilter(params.search);
  if (search !== undefined) {
    filters.search = search;
  }

  const category = parseStringFilter(params.category);
  if (category !== undefined) {
    filters.category = category;
  }

  const type = parseTypeFilter(params.type);
  if (type !== undefined) {
    filters.type = type;
  }

  const level = parseLevelFilter(params.level);
  if (level !== undefined) {
    filters.level = level;
  }

  const durationBucket = parseDurationFilter(params.duration);
  if (durationBucket !== undefined) {
    filters.durationBucket = durationBucket;
  }

  const ratingBucket = parseRatingFilter(params.rating);
  if (ratingBucket !== undefined) {
    filters.ratingBucket = ratingBucket;
  }

  if (getFirstParam(params.discount) === "1") {
    filters.discounted = true;
  }

  const sort = parseSortValue(params.sort);

  return { filters, sort };
}
