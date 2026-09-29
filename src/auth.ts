import bcrypt from "bcryptjs";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/auth.config";
import { LOGIN_ERROR_CODES, loginSchema } from "@/lib/auth-validation";
import { prisma } from "@/lib/prisma";

class InvalidCredentialsError extends CredentialsSignin {
  code = LOGIN_ERROR_CODES.invalidCredentials;
}

class AccountBlockedError extends CredentialsSignin {
  code = LOGIN_ERROR_CODES.accountBlocked;
}

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Пароль", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          throw new InvalidCredentialsError();
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
        });
        if (!user) {
          throw new InvalidCredentialsError();
        }

        const passwordMatches = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!passwordMatches) {
          throw new InvalidCredentialsError();
        }

        // Блокування перевіряємо ПІСЛЯ пароля: інакше будь-хто без пароля міг би
        // дізнатися, що конкретний email заблоковано.
        if (user.isBlocked) {
          throw new AccountBlockedError();
        }

        return {
          id: user.id,
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        };
      },
    }),
  ],
});
