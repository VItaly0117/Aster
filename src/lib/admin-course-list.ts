// Таблиця курсів адмінки (Епік 14): GET-параметри -> фільтри -> Prisma where.

type SearchParamValue = string | string[] | undefined;

export interface CourseListFilters {
  search?: string;
  published?: boolean;
}

const COURSE_LIST_PATH = "/admin/courses";

function firstValue(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseCourseListParams(params: Record<string, SearchParamValue>): {
  filters: CourseListFilters;
  page: number;
} {
  const filters: CourseListFilters = {};
  const search = firstValue(params.q)?.trim();
  if (search) {
    filters.search = search;
  }
  const status = firstValue(params.status);
  if (status === "published") {
    filters.published = true;
  } else if (status === "draft") {
    filters.published = false;
  }
  const rawPage = Number(firstValue(params.page));
  return { filters, page: Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1 };
}

type CourseCondition = { isPublished: boolean } | { title: { contains: string; mode: "insensitive" } };

export function toCourseWhereInput(filters: CourseListFilters): { AND?: CourseCondition[] } {
  const conditions: CourseCondition[] = [];
  if (filters.published !== undefined) {
    conditions.push({ isPublished: filters.published });
  }
  if (filters.search) {
    conditions.push({ title: { contains: filters.search, mode: "insensitive" } });
  }
  return conditions.length > 0 ? { AND: conditions } : {};
}

export function buildCourseListHref(filters: CourseListFilters, page: number): string {
  const query = new URLSearchParams();
  if (filters.search) {
    query.set("q", filters.search);
  }
  if (filters.published !== undefined) {
    query.set("status", filters.published ? "published" : "draft");
  }
  if (page > 1) {
    query.set("page", String(page));
  }
  const queryString = query.toString();
  return queryString ? `${COURSE_LIST_PATH}?${queryString}` : COURSE_LIST_PATH;
}
