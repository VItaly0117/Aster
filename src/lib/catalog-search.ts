import type { CourseFilterInput, CourseSort } from "./catalog";
import { sortCourses } from "./catalog";
import { normalizeSearchText, rankCourses } from "./search-rank";

export interface CatalogSearchOptions {
  search: string;
  sort: CourseSort;
  relevance: boolean;
  page: number;
  pageSize: number;
}

export interface CatalogSearchResult {
  courses: CourseFilterInput[];
  page: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

/** Search the catalog in-memory with relevance ordering and pagination. */
export function searchCatalog(
  courses: CourseFilterInput[],
  options: CatalogSearchOptions,
): CatalogSearchResult {
  const query = normalizeSearchText(options.search);

  // Запит може стати порожнім після нормалізації (наприклад, містив лише пробіли);
  // у такому разі фільтрація не потрібна, відображаємо все за вказаним сортуванням.
  if (!query) {
    const ordered = sortCourses(courses, options.sort);
    return paginate(ordered, options.page, options.pageSize);
  }

  const matched = filterMatchedCourses(courses, query);

  // Якщо релевантність вимкнена, просто застосовуємо обране сортування.
  let ordered: CourseFilterInput[];
  if (options.relevance) {
    ordered = rankByRelevance(matched, options.search);
  } else {
    ordered = sortCourses(matched, options.sort);
  }

  return paginate(ordered, options.page, options.pageSize);
}

function filterMatchedCourses(
  courses: CourseFilterInput[],
  normalizedQuery: string,
): CourseFilterInput[] {
  const tokens = normalizedQuery.split(" ");

  // Курс відповідає запиту, якщо кожне слово (І-логіка) знайдено хоча б в одному з полів.
  return courses.filter((course) => {
    const title = normalizeSearchText(course.title);
    const description = normalizeSearchText(course.description);
    const instructor = normalizeSearchText(course.instructorName);
    const category = normalizeSearchText(course.categoryName);

    return tokens.every(
      (token) =>
        title.includes(token) ||
        description.includes(token) ||
        instructor.includes(token) ||
        category.includes(token),
    );
  });
}

function rankByRelevance(
  matched: CourseFilterInput[],
  originalSearch: string,
): CourseFilterInput[] {
  // Алгоритм ранжування очікує поле shortDescription замість description.
  const searchable = matched.map((course) => ({
    ...course,
    shortDescription: course.description,
  }));

  const ranked = rankCourses(originalSearch, searchable);
  const rankedIds = new Set(ranked.map((course) => course.id));

  // Оскільки rankCourses працює з копіями об'єктів (через додане поле shortDescription),
  // ми повертаємо оригінальні об'єкти з matched за їхніми ідентифікаторами.
  const courseMap = new Map(matched.map((course) => [course.id, course]));
  const rankedCourses = ranked.map((course) => courseMap.get(course.id)!);

  // Деякі збіги (наприклад, виключно за іменем викладача) можуть ігноруватися алгоритмом ранжування;
  // ми не втрачаємо їх, а додаємо в кінець списку зі збереженням початкового відносного порядку.
  const remainingCourses = matched.filter(
    (course) => !rankedIds.has(course.id),
  );

  return [...rankedCourses, ...remainingCourses];
}

function paginate(
  courses: CourseFilterInput[],
  pageInput: number,
  pageSize: number,
): CatalogSearchResult {
  const totalItems = courses.length;
  const totalPages = Math.ceil(totalItems / pageSize);

  // Запобігаємо використанню некоректних або вихідних за межі номерів сторінок,
  // щоб уникнути від'ємних чи завеликих індексів при зрізі масиву.
  let page = 1;
  if (totalPages > 0) {
    const safeNum = Number.isFinite(pageInput) ? Math.trunc(pageInput) : 1;
    page = Math.max(1, Math.min(safeNum, totalPages));
  }

  const startIndex = (page - 1) * pageSize;
  const paginatedCourses = courses.slice(startIndex, startIndex + pageSize);

  return {
    courses: paginatedCourses,
    page,
    totalItems,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}
