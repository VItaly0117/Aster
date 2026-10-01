import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { resetPasswordSchema, validateInput } from "@/lib/auth-validation";
import { hashResetToken, isResetTokenValid } from "@/lib/password-reset";
import { prisma } from "@/lib/prisma";
import { getClientIp } from "@/lib/rate-limit";
import { limiters, tooManyRequestsResponse } from "@/lib/rate-limiters";

// Встановлення нового пароля за токеном — Епік 1. POST { token, password }.
// 200 — пароль змінено, 400 — помилки валідації або недійсний/прострочений токен.

const BCRYPT_COST = 10; // як у prisma/seed.ts
const INVALID_TOKEN_MESSAGE =
  "Посилання недійсне або прострочене. Запросіть скидання пароля ще раз.";

export async function POST(request: Request) {
  const limit = limiters.resetConfirm.check(getClientIp(request.headers));
  if (!limit.allowed) {
    return tooManyRequestsResponse(limit.retryAfterSeconds);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некоректний JSON" }, { status: 400 });
  }

  const validation = validateInput(resetPasswordSchema, body);
  if (!validation.success) {
    return NextResponse.json(
      { error: "Перевірте правильність заповнення полів", fieldErrors: validation.fieldErrors },
      { status: 400 },
    );
  }

  const tokenHash = hashResetToken(validation.data.token);
  const user = await prisma.user.findUnique({
    where: { passwordResetToken: tokenHash },
    select: { id: true, passwordResetExpiresAt: true },
  });
  if (
    !user ||
    !user.passwordResetExpiresAt ||
    !isResetTokenValid(user.passwordResetExpiresAt, new Date())
  ) {
    return NextResponse.json({ error: INVALID_TOKEN_MESSAGE }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(validation.data.password, BCRYPT_COST);
  // updateMany з умовою на токен — одноразовість: якщо два запити прийшли з тим самим
  // токеном одночасно, пароль змінить лише перший, другий отримає count === 0.
  const { count } = await prisma.user.updateMany({
    where: { id: user.id, passwordResetToken: tokenHash },
    data: { passwordHash, passwordResetToken: null, passwordResetExpiresAt: null },
  });
  if (count === 0) {
    return NextResponse.json({ error: INVALID_TOKEN_MESSAGE }, { status: 400 });
  }

  return NextResponse.json({ message: "Пароль змінено. Тепер можна увійти з новим паролем." });
}
