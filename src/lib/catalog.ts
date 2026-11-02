export interface CourseFilterInput {
  id: string;
  title: string;
  description: string;
  instructorName: string;
  categoryName: string;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  price: number;
  /** Ціна зі знижкою (ТЗ, розділ 3); діє, лише якщо менша за price. */
  discountPrice?: number | null;
  durationHours: number;
  ratingAvg: number;
  ratingCount?: number;
  /** Обкладинка курсу; якщо її немає, на картці показується заглушка. */
  imageUrl?: string | null;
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
  discounted?: boolean;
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

/** Ціна, яку фактично сплачує студент: зі знижкою, якщо вона коректна й менша за звичайну. */
export function effectivePrice(course: { price: number; discountPrice?: number | null }): number {
  const { price, discountPrice } = course;
  return discountPrice != null && discountPrice >= 0 && discountPrice < price ? discountPrice : price;
}

function hasDiscount(course: CourseFilterInput): boolean {
  return effectivePrice(course) < course.price;
}

function matchesSearch(course: CourseFilterInput, query: string): boolean {
  if (query === "") {
    return true;
  }

  return [
    course.title,
    course.description,
    course.instructorName,
    course.categoryName,
  ].some((value) => value.toLowerCase().includes(query));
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
  const normalizedSearch = filters.search?.trim().toLowerCase() ?? "";

  return courses.filter(
    (course) =>
      matchesSearch(course, normalizedSearch) &&
      matchesCategory(course, filters.category) &&
      matchesType(course, filters.type) &&
      matchesLevel(course, filters.level) &&
      matchesDurationBucket(course.durationHours, filters.durationBucket) &&
      matchesRatingBucket(course.ratingAvg, filters.ratingBucket) &&
      (!filters.discounted || hasDiscount(course)),
  );
}

/** Return a new array sorted according to the selected course ordering. */
export function sortCourses(
  courses: CourseFilterInput[],
  sort: CourseSort,
): CourseFilterInput[] {
  return [...courses].sort(getComparator(sort));
}
