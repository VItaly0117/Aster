import type { NextAuthConfig } from "next-auth";

// Спільна частина конфігурації Auth.js без Prisma/bcrypt: її імпортує src/proxy.ts,
// тож тут не має бути нічого, що звертається до БД на кожен запит.
// Повна конфігурація з Credentials-провайдером — у src/auth.ts.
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
    jwt({ token, user }) {
      // `user` є лише в момент входу — переносимо з нього поля в токен один раз.
      if (user) {
        token.id = user.id ?? token.sub ?? "";
        token.role = user.role;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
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
