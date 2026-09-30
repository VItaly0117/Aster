import bcrypt from "bcryptjs";
import { Prisma, Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { validateRegistrationInput } from "@/lib/auth-validation";
import { prisma } from "@/lib/prisma";
import { getClientIp } from "@/lib/rate-limit";
import { limiters, tooManyRequestsResponse } from "@/lib/rate-limiters";

// Реєстрація — Епік 1. POST { firstName, lastName, email, password }.
// 201 — створено, 400 — помилки валідації (fieldErrors), 409 — email уже зайнятий.

const BCRYPT_COST = 10; // як у prisma/seed.ts
const EMAIL_TAKEN_MESSAGE = "Користувач з таким email уже існує";

export async function POST(request: Request) {
  const limit = limiters.register.check(getClientIp(request.headers));
  if (!limit.allowed) {
    return tooManyRequestsResponse(limit.retryAfterSeconds);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некоректний JSON" }, { status: 400 });
  }

  const validation = validateRegistrationInput(body);
  if (!validation.success) {
    return NextResponse.json(
      { error: "Перевірте правильність заповнення полів", fieldErrors: validation.fieldErrors },
      { status: 400 },
    );
  }
  const { email, password, firstName, lastName } = validation.data;

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    return NextResponse.json({ error: EMAIL_TAKEN_MESSAGE }, { status: 409 });
  }

  try {
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: await bcrypt.hash(password, BCRYPT_COST),
        firstName,
        lastName,
        // Реєстрація ніколи не створює адміністраторів — роль не береться з тіла запиту.
        role: Role.STUDENT,
      },
      select: { id: true, email: true, firstName: true, lastName: true, role: true },
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    // Гонка двох одночасних реєстрацій: findUnique вище обидва пройшли,
    // а унікальний індекс у БД спрацював на другому insert.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: EMAIL_TAKEN_MESSAGE }, { status: 409 });
    }
    throw error;
  }
}
