import { describe, expect, it } from "vitest";
import { limiters, tooManyRequestsResponse, userMutationPolicies } from "./rate-limiters";

const FIFTEEN_MINUTES = 15 * 60_000;

describe("userMutationPolicies", () => {
  it.each([
    ["enroll", 30],
    ["completeLesson", 120],
    ["submitTest", 30],
    ["submitAssignment", 30],
    ["saveReview", 10],
    ["updateProfile", 10],
    ["changePassword", 10],
  ] as const)("keeps %s at %i requests per 15 minutes", (policy, expectedLimit) => {
    expect(userMutationPolicies[policy]).toEqual({ limit: expectedLimit, windowMs: FIFTEEN_MINUTES });
  });

  it("uses independent limiters for every user mutation", () => {
    const mutationLimiters = [
      limiters.enroll,
      limiters.completeLesson,
      limiters.submitTest,
      limiters.submitAssignment,
      limiters.saveReview,
      limiters.updateProfile,
      limiters.changePassword,
    ];

    expect(new Set(mutationLimiters).size).toBe(mutationLimiters.length);
  });
});

describe("tooManyRequestsResponse", () => {
  it("returns 429 with Retry-After", async () => {
    const response = tooManyRequestsResponse(42);

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("42");
    await expect(response.json()).resolves.toEqual({
      error: "Too many requests. Please try again later.",
    });
  });
});
