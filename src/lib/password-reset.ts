import { createHash, randomBytes } from "node:crypto";

// Чиста логіка скидання пароля (Епік 1, спрощена навчальна форма з ТЗ).

export const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 година
const RESET_TOKEN_BYTES = 32;

/** Generate a URL-safe random token that is sent to the user (never stored as is). */
export function generateResetToken(): string {
  return randomBytes(RESET_TOKEN_BYTES).toString("base64url");
}

/**
 * У БД зберігаємо лише SHA-256 від токена: витік таблиці users не дає готових
 * посилань для скидання. Bcrypt тут не потрібен — токен уже 256-бітний випадковий,
 * перебір неможливий, а детермінований хеш дозволяє шукати за ним через @unique.
 */
export function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function resetTokenExpiresAt(now: Date): Date {
  return new Date(now.getTime() + RESET_TOKEN_TTL_MS);
}

export function isResetTokenValid(expiresAt: Date, now: Date): boolean {
  return now.getTime() < expiresAt.getTime();
}
