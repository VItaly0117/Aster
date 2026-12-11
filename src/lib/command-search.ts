import { normalizeSearchText, rankCourses, type SearchableCourse } from "./search-rank";

// Дані й логіка палітри пошуку (⌘K / Ctrl+K): сторінки сайту + курси з рейтингом каталогу.
export interface IndexedCourse extends SearchableCourse {
  instructorName: string | null;
}

export interface CommandItem {
  kind: "page" | "course";
  href: string;
  title: string;
  subtitle: string | null;
}

const PAGES: Array<{ href: string; title: string; keywords: string; signedIn?: boolean }> = [
  { href: "/catalog", title: "Explore courses", keywords: "catalog browse all courses" },
  { href: "/dashboard", title: "My learning", keywords: "dashboard my courses progress certificates", signedIn: true },
  { href: "/dashboard/profile", title: "Profile settings", keywords: "profile account password avatar", signedIn: true },
  { href: "/blog", title: "Blog", keywords: "blog articles news" },
  { href: "/about", title: "Our story", keywords: "about us team mission" },
  { href: "/help", title: "Help center", keywords: "help faq support questions" },
];

export const MAX_COURSE_RESULTS = 6;

export function searchCommands(query: string, courses: IndexedCourse[], signedIn: boolean): CommandItem[] {
  const normalized = normalizeSearchText(query);
  const pages = PAGES.filter((page) => signedIn || !page.signedIn).filter(
    (page) =>
      !normalized ||
      normalized.split(" ").every((token) => normalizeSearchText(`${page.title} ${page.keywords}`).includes(token)),
  );
  const ranked = normalized ? rankCourses(query, courses) : courses;
  const courseItems = ranked.slice(0, MAX_COURSE_RESULTS).map<CommandItem>((course) => ({
    kind: "course",
    href: `/courses/${course.id}`,
    title: course.title,
    subtitle: [course.categoryName, course.instructorName].filter(Boolean).join(" · ") || null,
  }));
  const pageItems = pages.map<CommandItem>((page) => ({ kind: "page", href: page.href, title: page.title, subtitle: null }));
  // Із запитом курси важливіші за сторінки; без запиту спершу навігація.
  return normalized ? [...courseItems, ...pageItems] : [...pageItems, ...courseItems];
}
