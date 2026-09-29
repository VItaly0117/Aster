import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import { resolveRouteAccess } from "@/lib/access-control";

// Розмежування доступу за ролями — Епік 1. У Next.js 16 файл middleware.ts
// перейменовано на proxy.ts (node_modules/next/dist/docs/.../file-conventions/proxy.md).
// Сама логіка правил — у src/lib/access-control.ts (покрита тестами).
//
// Тут лише authConfig без Prisma: роль читається з підписаного JWT-cookie, без запиту до БД.
const { auth } = NextAuth(authConfig);

export default auth((request) => {
  const { pathname, search } = request.nextUrl;
  const decision = resolveRouteAccess(pathname, search, request.auth?.user?.role ?? null);
  if (decision.type === "redirect") {
    return NextResponse.redirect(new URL(decision.location, request.nextUrl.origin));
  }
  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/courses/:courseId/lessons/:path*",
    "/courses/:courseId/modules/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
  ],
};
