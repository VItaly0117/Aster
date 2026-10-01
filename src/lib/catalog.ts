import { normalizeSearchText, rankCourses } from "./search-rank";

export interface CourseFilterInput {
  id: string;
  title: string;
  description: string;
  instructorName: string;
  categoryName: string;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  price: number;
  durationHours: number;
  ratingAvg: number;
  ratingCount?: number;
  createdAt: string;
  studentsCount: number;
}

export interface CourseFilters {
  search?: string;
  category?: string;
  type?: "free" | "paid";
  level?: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  durationBucket?: "under5" | "5to20" | "over20";
  ratingBucket?: "9to10" | "8to9" | "7to8";
}

export type CourseSort =
  | "popular"
  | "rating"
  | "name"
  | "newest"
  | "price-asc"
  | "price-desc";

type CourseComparator = (
  first: CourseFilterInput,
  second: CourseFilterInput,
) => number;

function matchesSearch(course: CourseFilterInput, query: string): boolean {
  if (query === "") {
    return true;
  }

  // Поле і запит нормалізуються однаково (регістр, апострофи, ґ→г), інакше "об'єкт" не знайде "обʼєкт".
  return [
    course.title,
    course.description,
    course.instructorName,
    course.categoryName,
  ].some((value) => normalizeSearchText(value).includes(query));
}

function matchesCategory(
  course: CourseFilterInput,
  category: string | undefined,
): boolean {
  if (category === undefined) {
    return true;
  }

  return course.categoryName.toLowerCase() === category.toLowerCase();
}

function matchesType(
  course: CourseFilterInput,
  type: CourseFilters["type"],
): boolean {
  if (type === undefined) {
    return true;
  }

  return type === "free" ? course.price === 0 : course.price > 0;
}

function matchesLevel(
  course: CourseFilterInput,
  level: CourseFilters["level"],
): boolean {
  return level === undefined || course.level === level;
}

function matchesDurationBucket(
  durationHours: number,
  bucket: CourseFilters["durationBucket"],
): boolean {
  if (bucket === undefined) {
    return true;
  }

  if (bucket === "under5") {
    return durationHours < 5;
  }

  if (bucket === "5to20") {
    return durationHours >= 5 && durationHours <= 20;
  }

  return durationHours > 20;
}

function matchesRatingBucket(
  ratingAvg: number,
  bucket: CourseFilters["ratingBucket"],
): boolean {
  if (bucket === undefined) {
    return true;
  }

  if (bucket === "9to10") {
    return ratingAvg >= 9 && ratingAvg <= 10;
  }

  if (bucket === "8to9") {
    return ratingAvg >= 8 && ratingAvg < 9;
  }

  return ratingAvg >= 7 && ratingAvg < 8;
}

function compareAscending(first: string, second: string): number {
  return first < second ? -1 : first > second ? 1 : 0;
}

function compareDescending(first: string, second: string): number {
  return first > second ? -1 : first < second ? 1 : 0;
}

function getComparator(sort: CourseSort): CourseComparator {
  switch (sort) {
    case "popular":
      return (first, second) => second.studentsCount - first.studentsCount;
    case "rating":
      return (first, second) => second.ratingAvg - first.ratingAvg;
    case "name":
      return (first, second) =>
        compareAscending(
          first.title.toLowerCase(),
          second.title.toLowerCase(),
        );
    case "newest":
      return (first, second) =>
        compareDescending(first.createdAt, second.createdAt);
    case "price-asc":
      return (first, second) => first.price - second.price;
    case "price-desc":
      return (first, second) => second.price - first.price;
  }
}

/** Return courses matching every provided filter. */
export function filterCourses(
  courses: CourseFilterInput[],
  filters: CourseFilters,
): CourseFilterInput[] {
  const normalizedSearch = normalizeSearchText(filters.search ?? "");

  return courses.filter(
    (course) =>
      matchesSearch(course, normalizedSearch) &&
      matchesCategory(course, filters.category) &&
      matchesType(course, filters.type) &&
      matchesLevel(course, filters.level) &&
      matchesDurationBucket(course.durationHours, filters.durationBucket) &&
      matchesRatingBucket(course.ratingAvg, filters.ratingBucket),
  );
}

/** Return a new array sorted according to the selected course ordering. */
export function sortCourses(
  courses: CourseFilterInput[],
  sort: CourseSort,
): CourseFilterInput[] {
  return [...courses].sort(getComparator(sort));
}

/**
 * Порядок за релевантністю для вже відфільтрованих курсів: спочатку ті, що пройшли ранжування
 * (назва > опис > категорія), потім збіги лише за ім'ям викладача — rankCourses їх не бачить,
 * але фільтр їх уже пропустив, тож губити їх не можна.
 */
export function orderBySearchRelevance(
  courses: CourseFilterInput[],
  search: string,
): CourseFilterInput[] {
  const ranked = rankCourses(
    search,
    courses.map((course) => ({ ...course, shortDescription: course.description })),
  );
  const rankedIds = new Set(ranked.map((course) => course.id));
  const byId = new Map(courses.map((course) => [course.id, course]));
  const rest = courses.filter((course) => !rankedIds.has(course.id));
  return [...ranked.map((course) => byId.get(course.id) as CourseFilterInput), ...rest];
}
