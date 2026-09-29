import type { Role } from "@prisma/client";

// Чиста логіка розмежування доступу за ролями (Епік 1). Використовується в src/proxy.ts;
// винесена окремо, щоб правила можна було протестувати без Next.js і Auth.js.

export const DEFAULT_AUTHENTICATED_PATH = "/dashboard";
export const LOGIN_PATH = "/login";
export const ACCESS_DENIED_PARAM = "denied";

export type AccessDecision = { type: "allow" } | { type: "redirect"; location: string };

const ALLOW: AccessDecision = { type: "allow" };

function isUnder(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

const GUEST_ONLY_PATHS = ["/login", "/register", "/forgot-password", "/reset-password"];

export function resolveRouteAccess(
  pathname: string,
  search: string,
  role: Role | null,
): AccessDecision {
  const isAdminArea = isUnder(pathname, "/admin");
  const isProtected = isAdminArea || isUnder(pathname, "/dashboard");

  if (role === null) {
    if (!isProtected) {
      return ALLOW;
    }
    const callbackUrl = encodeURIComponent(`${pathname}${search}`);
    return { type: "redirect", location: `${LOGIN_PATH}?callbackUrl=${callbackUrl}` };
  }

  if (GUEST_ONLY_PATHS.some((path) => isUnder(pathname, path))) {
    return { type: "redirect", location: DEFAULT_AUTHENTICATED_PATH };
  }

  if (isAdminArea && role !== "ADMIN") {
    return {
      type: "redirect",
      location: `${DEFAULT_AUTHENTICATED_PATH}?${ACCESS_DENIED_PARAM}=1`,
    };
  }

  return ALLOW;
}

/**
 * Захист від open redirect: callbackUrl з query-рядка приймаємо лише як шлях
 * всередині застосунку ("/admin"), а не "https://evil.example" чи "//evil.example".
 */
export function safeCallbackUrl(
  raw: string | string[] | undefined | null,
  fallback: string = DEFAULT_AUTHENTICATED_PATH,
): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  return value;
}
