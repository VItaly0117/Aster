import { NextResponse } from "next/server";
import { forgotPasswordSchema, validateInput } from "@/lib/auth-validation";
import {
  generateResetToken,
  hashResetToken,
  resetTokenExpiresAt,
} from "@/lib/password-reset";
import { prisma } from "@/lib/prisma";
import { getClientIp } from "@/lib/rate-limit";
import { limiters, tooManyRequestsResponse } from "@/lib/rate-limiters";

// Запит на скидання пароля — Епік 1. POST { email } -> { message, resetUrl }.
//
// НАВЧАЛЬНА ВЕРСІЯ (ТЗ: "у спрощеній навчальній формі"): замість надсилання листа
// посилання повертається у відповіді (сторінка /forgot-password показує його на екрані)
// і пишеться в консоль сервера. У реальному продукті тут був би виклик поштового
// сервісу, а у відповіді — лише загальне повідомлення без посилання.

const GENERIC_MESSAGE =
  "Якщо акаунт з таким email існує, для нього створено посилання для скидання пароля.";

export async function POST(request: Request) {
  const limit = limiters.resetRequest.check(getClientIp(request.headers));
  if (!limit.allowed) {
    return tooManyRequestsResponse(limit.retryAfterSeconds);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некоректний JSON" }, { status: 400 });
  }

  const validation = validateInput(forgotPasswordSchema, body);
  if (!validation.success) {
    return NextResponse.json(
      { error: "Перевірте правильність заповнення полів", fieldErrors: validation.fieldErrors },
      { status: 400 },
    );
  }

  const user = await prisma.user.findUnique({
    where: { email: validation.data.email },
    select: { id: true, isBlocked: true },
  });
  if (!user || user.isBlocked) {
    return NextResponse.json({ message: GENERIC_MESSAGE, resetUrl: null });
  }

  const token = generateResetToken();
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordResetToken: hashResetToken(token),
      passwordResetExpiresAt: resetTokenExpiresAt(new Date()),
    },
  });

  const resetUrl = new URL(`/reset-password?token=${token}`, request.url).toString();
  // Замінник листа в навчальній версії — див. коментар угорі файлу.
  console.info(`[password-reset] Посилання для ${validation.data.email}: ${resetUrl}`);

  return NextResponse.json({ message: GENERIC_MESSAGE, resetUrl });
}
