import type { MetadataRoute } from "next";
import { resolveBaseUrl } from "@/lib/seo";

// Службові та особисті розділи не потрібні в пошуку.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/dashboard", "/ui-kit"] },
    sitemap: `${resolveBaseUrl({
      NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
      VERCEL_URL: process.env.VERCEL_URL,
    })}/sitemap.xml`,
  };
}
