import { SITE_NAME } from "./site-config";

export interface SitemapEntry {
  url: string;
  changeFrequency: "daily" | "weekly" | "monthly";
  priority: number;
}

export interface EnvVariables {
  NEXT_PUBLIC_SITE_URL?: string;
  VERCEL_URL?: string;
}

export interface CourseData {
  id: string;
  title: string;
  shortDescription: string;
  price: number;
  discountPrice?: number | null;
  instructorName?: string | null;
}

// Використовуємо origin замість сирого URL, щоб відкинути шляхи або параметри
export function resolveBaseUrl(env: EnvVariables): string {
  if (env.NEXT_PUBLIC_SITE_URL) {
    try {
      const url = new URL(env.NEXT_PUBLIC_SITE_URL);
      if (url.protocol === "http:" || url.protocol === "https:") {
        return url.origin;
      }
    } catch {
      // Ігноруємо помилки парсингу URL, переходимо до наступного варіанту
    }
  }

  if (env.VERCEL_URL) {
    return `https://${env.VERCEL_URL}`;
  }

  return "http://localhost:3000";
}

// Генеруємо плоский список URL, зберігаючи лише перше входження кожного
export function buildSitemapEntries({
  baseUrl,
  staticPaths,
  courseIds,
}: {
  baseUrl: string;
  staticPaths: string[];
  courseIds: string[];
}): SitemapEntry[] {
  const cleanBase = baseUrl.replace(/\/$/, "");
  const entries: SitemapEntry[] = [];
  const seenUrls = new Set<string>();

  const addEntry = (path: string, changeFrequency: SitemapEntry["changeFrequency"], priority: number): void => {
    const url = `${cleanBase}${path}`;
    if (!seenUrls.has(url)) {
      seenUrls.add(url);
      entries.push({ url, changeFrequency, priority });
    }
  };

  for (const path of staticPaths) {
    if (path === "/") {
      addEntry(path, "daily", 1);
    } else {
      addEntry(path, "weekly", 0.7);
    }
  }

  for (const id of courseIds) {
    addEntry(`/courses/${encodeURIComponent(id)}`, "weekly", 0.8);
  }

  return entries;
}

// Формуємо об'єкт за стандартом schema.org для покращення SEO
export function courseJsonLd(course: CourseData, baseUrl: string): Record<string, unknown> {
  const cleanBase = baseUrl.replace(/\/$/, "");
  const effectivePrice = course.discountPrice ?? course.price;
  const category = effectivePrice === 0 ? "Free" : "Paid";

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.shortDescription,
    url: `${cleanBase}/courses/${encodeURIComponent(course.id)}`,
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
    },
    offers: {
      "@type": "Offer",
      price: String(effectivePrice),
      priceCurrency: "UAH",
      category,
    },
  };

  // Додаємо викладача тільки якщо ім'я вказано, щоб уникнути порожніх полів у розмітці
  if (course.instructorName) {
    jsonLd.instructor = {
      "@type": "Person",
      name: course.instructorName,
    };
  }

  return jsonLd;
}

// Екрануємо небезпечні символи, щоб запобігти XSS при вставці JSON в тег script
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export interface CourseStructuredDataInput extends Omit<CourseData, "discountPrice"> {
  isPublished: boolean;
  isDiscounted: boolean;
  discountPrice: number | null;
}

/**
 * JSON-LD для сторінки курсу, готовий до вставки в <script type="application/ld+json">.
 * Неопублікований курс не індексуємо (null); ціну зі знижкою беремо лише за isDiscounted.
 */
export function courseStructuredData(course: CourseStructuredDataInput, baseUrl: string): string | null {
  if (!course.isPublished) {
    return null;
  }
  const { id, title, shortDescription, price, instructorName } = course;
  const discountPrice = course.isDiscounted ? course.discountPrice : null;
  return serializeJsonLd(courseJsonLd({ id, title, shortDescription, price, discountPrice, instructorName }, baseUrl));
}
