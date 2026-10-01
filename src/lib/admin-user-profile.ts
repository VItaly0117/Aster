import { calculateProgressPercent } from "./progress";

// Зведення навчання користувача для профілю в адмін-панелі (ТЗ, розділ 17).

export interface UserEnrollmentProgress {
  courseId: string;
  status: "ACTIVE" | "COMPLETED";
  completedLessons: number;
  totalLessons: number;
}

export interface UserLearningSummary {
  courses: (UserEnrollmentProgress & { percent: number })[];
  enrolled: number;
  completed: number;
  inProgress: number;
}

export function summarizeUserLearning(enrollments: UserEnrollmentProgress[]): UserLearningSummary {
  const courses = enrollments.map((enrollment) => ({
    ...enrollment,
    percent: calculateProgressPercent(enrollment.completedLessons, enrollment.totalLessons),
  }));
  const completed = courses.filter((course) => course.status === "COMPLETED").length;
  return { courses, enrolled: courses.length, completed, inProgress: courses.length - completed };
}
