import { NextResponse } from "next/server";
import { createRateLimiter, type RateLimiter } from "@/lib/rate-limit";

// Спільні лімітери для чутливих ендпойнтів (захист від перебору паролів і спаму).
// Лічильники живуть у пам'яті одного процесу: для одного сервера цього достатньо,
// а на кількох інстансах (Vercel) ліміт діє окремо на кожен — для серйозного
// продакшну потрібне спільне сховище (Redis/Upstash).

const MINUTE_MS = 60_000;

type Limiters = {
  loginByIpAndEmail: RateLimiter;
  loginByIp: RateLimiter;
  register: RateLimiter;
  resetRequest: RateLimiter;
  resetConfirm: RateLimiter;
};

// globalThis — щоб гаряче перезавантаження в `next dev` не скидало лічильники.
const globalForLimiters = globalThis as unknown as { __promLimiters?: Limiters };

export const limiters: Limiters = (globalForLimiters.__promLimiters ??= {
  // 5 невдалих спроб на пару «IP + email» за 15 хв; окремо 30 на IP, щоб не можна було
  // перебирати багато email з однієї адреси.
  loginByIpAndEmail: createRateLimiter({ limit: 5, windowMs: 15 * MINUTE_MS }),
  loginByIp: createRateLimiter({ limit: 30, windowMs: 15 * MINUTE_MS }),
  register: createRateLimiter({ limit: 5, windowMs: 60 * MINUTE_MS }),
  resetRequest: createRateLimiter({ limit: 5, windowMs: 15 * MINUTE_MS }),
  resetConfirm: createRateLimiter({ limit: 10, windowMs: 15 * MINUTE_MS }),
});

export function tooManyRequestsResponse(retryAfterSeconds: number): NextResponse {
  return NextResponse.json(
    { error: "Забагато запитів. Спробуйте пізніше." },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
  );
}
