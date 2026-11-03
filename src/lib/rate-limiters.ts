import { NextResponse } from "next/server";
import { createRateLimiter, type RateLimitOptions, type RateLimiter } from "./rate-limit";

// Лічильники живуть у пам'яті одного процесу. Для кількох інстансів потрібне
// спільне сховище на кшталт Redis/Upstash.
const MINUTE_MS = 60_000;

export const userMutationPolicies = {
  enroll: { limit: 30, windowMs: 15 * MINUTE_MS },
  completeLesson: { limit: 120, windowMs: 15 * MINUTE_MS },
  submitTest: { limit: 30, windowMs: 15 * MINUTE_MS },
  submitAssignment: { limit: 30, windowMs: 15 * MINUTE_MS },
  saveReview: { limit: 10, windowMs: 15 * MINUTE_MS },
  updateProfile: { limit: 10, windowMs: 15 * MINUTE_MS },
  changePassword: { limit: 10, windowMs: 15 * MINUTE_MS },
} as const satisfies Record<string, RateLimitOptions>;

type Limiters = {
  loginByIpAndEmail: RateLimiter;
  loginByIp: RateLimiter;
  register: RateLimiter;
  resetRequest: RateLimiter;
  resetConfirm: RateLimiter;
  enroll: RateLimiter;
  completeLesson: RateLimiter;
  submitTest: RateLimiter;
  submitAssignment: RateLimiter;
  saveReview: RateLimiter;
  updateProfile: RateLimiter;
  changePassword: RateLimiter;
};

// globalThis — щоб гаряче перезавантаження в `next dev` не скидало лічильники.
const globalForLimiters = globalThis as unknown as { __promLimiters?: Limiters };

export const limiters: Limiters = (globalForLimiters.__promLimiters ??= {
  loginByIpAndEmail: createRateLimiter({ limit: 5, windowMs: 15 * MINUTE_MS }),
  loginByIp: createRateLimiter({ limit: 30, windowMs: 15 * MINUTE_MS }),
  register: createRateLimiter({ limit: 5, windowMs: 60 * MINUTE_MS }),
  resetRequest: createRateLimiter({ limit: 5, windowMs: 15 * MINUTE_MS }),
  resetConfirm: createRateLimiter({ limit: 10, windowMs: 15 * MINUTE_MS }),
  enroll: createRateLimiter(userMutationPolicies.enroll),
  completeLesson: createRateLimiter(userMutationPolicies.completeLesson),
  submitTest: createRateLimiter(userMutationPolicies.submitTest),
  submitAssignment: createRateLimiter(userMutationPolicies.submitAssignment),
  saveReview: createRateLimiter(userMutationPolicies.saveReview),
  updateProfile: createRateLimiter(userMutationPolicies.updateProfile),
  changePassword: createRateLimiter(userMutationPolicies.changePassword),
});

// Під час HMR globalThis може ще містити об'єкт зі старої версії модуля.
limiters.enroll ??= createRateLimiter(userMutationPolicies.enroll);
limiters.completeLesson ??= createRateLimiter(userMutationPolicies.completeLesson);
limiters.submitTest ??= createRateLimiter(userMutationPolicies.submitTest);
limiters.submitAssignment ??= createRateLimiter(userMutationPolicies.submitAssignment);
limiters.saveReview ??= createRateLimiter(userMutationPolicies.saveReview);
limiters.updateProfile ??= createRateLimiter(userMutationPolicies.updateProfile);
limiters.changePassword ??= createRateLimiter(userMutationPolicies.changePassword);

export function tooManyRequestsResponse(retryAfterSeconds: number): NextResponse {
  return NextResponse.json(
    { error: "Too many requests. Please try again later." },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
  );
}
