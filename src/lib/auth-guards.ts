import type { Session } from "next-auth";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ACCESS_DENIED_PARAM, DEFAULT_AUTHENTICATED_PATH, LOGIN_PATH } from "@/lib/access-control";

// Серверні гарди для сторінок/Server Actions/route handlers наступних епіків (2, 13–15).
// src/proxy.ts вже робить редиректи, але Next.js радить перевіряти доступ і біля даних:
// Server Action чи API-роут можуть опинитися поза matcher-ом proxy.

export type AuthenticatedUser = Session["user"];

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const session = await auth();
  return session?.user ?? null;
}

export async function requireUser(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(LOGIN_PATH);
  }
  return user;
}

export async function requireAdmin(): Promise<AuthenticatedUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    redirect(`${DEFAULT_AUTHENTICATED_PATH}?${ACCESS_DENIED_PARAM}=1`);
  }
  return user;
}
