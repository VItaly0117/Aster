import { describe, expect, it } from "vitest";
import { MIN_COMPLETED_LESSONS_FOR_REVIEW, hasReviewProgress } from "./review-eligibility";

// ТЗ, розділ 16: відгук — «після завершення або проходження частини курсу».

describe("hasReviewProgress", () => {
  it("забороняє відгук записаному студенту без жодного завершеного уроку", () => {
    expect(hasReviewProgress({ enrollmentStatus: "ACTIVE", completedLessons: 0 })).toBe(false);
  });

  it("дозволяє відгук після першого завершеного уроку", () => {
    expect(hasReviewProgress({ enrollmentStatus: "ACTIVE", completedLessons: MIN_COMPLETED_LESSONS_FOR_REVIEW })).toBe(true);
  });

  it("дозволяє відгук при частковому проходженні курсу", () => {
    expect(hasReviewProgress({ enrollmentStatus: "ACTIVE", completedLessons: 5 })).toBe(true);
  });

  it("дозволяє відгук після завершення курсу навіть без записів про уроки", () => {
    // Курс міг бути позначений завершеним до того, як адмін змінив програму.
    expect(hasReviewProgress({ enrollmentStatus: "COMPLETED", completedLessons: 0 })).toBe(true);
  });

  it("поріг — рівно один урок, щоб «частина курсу» не вимагала довільного відсотка", () => {
    expect(MIN_COMPLETED_LESSONS_FOR_REVIEW).toBe(1);
  });
});
