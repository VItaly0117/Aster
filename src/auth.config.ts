import type { NextAuthConfig } from "next-auth";

// Спільна частина конфігурації Auth.js без Prisma/bcrypt: її імпортує src/proxy.ts,
// тож тут не має бути нічого, що звертається до БД на кожен запит.
// Повна конфігурація з Credentials-провайдером — у src/auth.ts.
const NAME_MAX_LENGTH = 100;

function readNameUpdate(payload: unknown): { firstName: string; lastName: string } | null {
  if (typeof payload !== "object" || payload === null || !("user" in payload)) {
    return null;
  }
  const user = payload.user;
  if (typeof user !== "object" || user === null || !("firstName" in user) || !("lastName" in user)) {
    return null;
  }
  const { firstName, lastName } = user;
  if (typeof firstName !== "string" || typeof lastName !== "string") {
    return null;
  }
  const trimmedFirst = firstName.trim();
  const trimmedLast = lastName.trim();
  if (!trimmedFirst || !trimmedLast || trimmedFirst.length > NAME_MAX_LENGTH || trimmedLast.length > NAME_MAX_LENGTH) {
    return null;
  }
  return { firstName: trimmedFirst, lastName: trimmedLast };
}

export const authConfig = {
  // Без адаптера: сесія живе в підписаному JWT-cookie, окремі таблиці Session/Account
  // не потрібні.
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  // Для самостійного хостингу (`next start`) без AUTH_URL: довіряємо Host-заголовку.
  trustHost: true,
  providers: [],
  callbacks: {
    jwt({ token, user, trigger, session }) {
      // `user` є лише в момент входу — переносимо з нього поля в токен один раз.
      if (user) {
        token.id = user.id ?? token.sub ?? "";
        token.role = user.role;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
      }
      // trigger "update" — виклик unstable_update() після редагування профілю. Те саме
      // оновлення клієнт може надіслати сам (POST /api/auth/session), тому беремо лише
      // ім'я/прізвище: роль чи id з цього payload ніколи не потрапляють у токен.
      if (trigger === "update") {
        const names = readNameUpdate(session);
        if (names) {
          token.firstName = names.firstName;
          token.lastName = names.lastName;
          token.name = `${names.firstName} ${names.lastName}`;
        }
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.firstName = token.firstName;
      session.user.lastName = token.lastName;
      return session;
    },
  },
} satisfies NextAuthConfig;
