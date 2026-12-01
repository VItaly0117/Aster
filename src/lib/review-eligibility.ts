import type { EnrollmentStatus } from "@prisma/client";

// ТЗ, розділ 16: відгук можна залишити «після завершення або проходження частини курсу».
// «Частина курсу» = хоча б один завершений урок.
export const MIN_COMPLETED_LESSONS_FOR_REVIEW = 1;

export interface ReviewProgress {
  enrollmentStatus: EnrollmentStatus;
  completedLessons: number;
}

export function hasReviewProgress({ enrollmentStatus, completedLessons }: ReviewProgress): boolean {
  return enrollmentStatus === "COMPLETED" || completedLessons >= MIN_COMPLETED_LESSONS_FOR_REVIEW;
}
