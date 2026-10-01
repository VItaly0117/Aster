import { cache } from "react";
import type { Session } from "next-auth";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ACCESS_DENIED_PARAM, DEFAULT_AUTHENTICATED_PATH, LOGIN_PATH } from "@/lib/access-control";
import { applyFreshUser } from "@/lib/fresh-user";
import { prisma } from "@/lib/prisma";

// Серверні гарди для сторінок/Server Actions/route handlers наступних епіків (2, 13–15).
// src/proxy.ts вже робить редиректи, але Next.js радить перевіряти доступ і біля даних:
// Server Action чи API-роут можуть опинитися поза matcher-ом proxy.

export type AuthenticatedUser = Session["user"];

/** Route handler, що скидає cookie сесії й веде на /login (див. src/app/session-ended). */
export const SESSION_ENDED_PATH = "/session-ended";

/**
 * Поточний користувач зі СВІЖИМИ роллю та станом блокування.
 *
 * Сесія — це JWT на 30 днів: роль і блокування «запечатані» в ньому в момент входу, тож
 * заблокований (або розжалуваний) користувач із живою cookie лишався б при доступі. Тому
 * гард щоразу звіряє токен із записом у БД (один запит по первинному ключу) через чисту
 * applyFreshUser(). React cache() ділить цей запит між layout і сторінкою в межах одного
 * рендеру.
 *
 * Якщо БД недоступна, повертаємо користувача з токена: усі дії з даними все одно
 * потребують БД і впадуть самі, а сторінки з fallback-станом «дані недоступні» не
 * перетворюються на хибний вихід із системи.
 */
export const getCurrentUser = cache(async (): Promise<AuthenticatedUser | null> => {
  const session = await auth();
  const sessionUser = session?.user;
  if (!sessionUser) {
    return null;
  }

  try {
    const fresh = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: { role: true, isBlocked: true, firstName: true, lastName: true },
    });
    return applyFreshUser(sessionUser, fresh);
  } catch {
    return sessionUser;
  }
});

export async function requireUser(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    // Якщо cookie ще є, а користувача заблоковано/видалено, проста переадресація на /login
    // зациклилася б: proxy бачить JWT і повертає авторизованого з /login назад у кабінет.
    // Тому спершу скидаємо сесію.
    const session = await auth();
    redirect(session?.user ? SESSION_ENDED_PATH : LOGIN_PATH);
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
