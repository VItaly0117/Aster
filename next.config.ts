import type { NextConfig } from "next";
import { buildSecurityHeaders } from "./src/lib/security-headers";
import { resolveBaseUrl } from "./src/lib/seo";

const isProduction = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  async headers() {
    // Заголовки безпеки (CSP, HSTS, X-Frame-Options...) для всіх маршрутів.
    return [
      {
        source: "/:path*",
        headers: buildSecurityHeaders({
          isProduction,
          // HTTPS примусово лише для справжнього https-деплою (Vercel або задано https-адресу сайту).
          forceHttps:
            isProduction &&
            resolveBaseUrl({
              NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
              VERCEL_URL: process.env.VERCEL_URL,
            }).startsWith("https://"),
        }),
      },
    ];
  },
};

export default nextConfig;
