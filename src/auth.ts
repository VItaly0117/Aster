import bcrypt from "bcryptjs";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/auth.config";
import { LOGIN_ERROR_CODES, loginSchema } from "@/lib/auth-validation";
import { prisma } from "@/lib/prisma";
import { getClientIp } from "@/lib/rate-limit";
import { limiters } from "@/lib/rate-limiters";

class InvalidCredentialsError extends CredentialsSignin {
  code = LOGIN_ERROR_CODES.invalidCredentials;
}

class AccountBlockedError extends CredentialsSignin {
  code = LOGIN_ERROR_CODES.accountBlocked;
}

class TooManyAttemptsError extends CredentialsSignin {
  code = LOGIN_ERROR_CODES.tooManyAttempts;
}

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          throw new InvalidCredentialsError();
        }

        // Захист від перебору паролів: ліміт і на пару «IP + email», і на IP загалом.
        // Перевірка йде ДО запиту в БД і bcrypt — заблокований клієнт не навантажує сервер.
        const ip = getClientIp(request.headers);
        const pairKey = `${ip}|${parsed.data.email}`;
        const byPair = limiters.loginByIpAndEmail.check(pairKey);
        const byIp = limiters.loginByIp.check(ip);
        if (!byPair.allowed || !byIp.allowed) {
          throw new TooManyAttemptsError();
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

        // Вдалий вхід скидає лічильник пари, щоб законний користувач не «накопичував» спроби.
        limiters.loginByIpAndEmail.reset(pairKey);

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
