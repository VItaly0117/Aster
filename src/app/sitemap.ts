import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { buildSitemapEntries, resolveBaseUrl } from "@/lib/seo";

// Карта сайту для пошукових систем: головні сторінки + усі опубліковані курси.
// Запит у БД — під час запиту, а не під час збірки, тож збірка проходить без БД.
export const dynamic = "force-dynamic";

const STATIC_PATHS = ["/", "/catalog", "/blog", "/login", "/register"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let courseIds: string[] = [];
  try {
    const courses = await prisma.course.findMany({
      where: { isPublished: true },
      select: { id: true },
      orderBy: { createdAt: "desc" },
    });
    courseIds = courses.map((course) => course.id);
  } catch (error) {
    // Якщо БД недоступна — віддаємо хоча б статичні сторінки.
    console.error("[sitemap] Не вдалося завантажити курси:", error);
  }

  return buildSitemapEntries({
    baseUrl: resolveBaseUrl({
      NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
      VERCEL_URL: process.env.VERCEL_URL,
    }),
    staticPaths: STATIC_PATHS,
    courseIds,
  });
}
