import type { EnrollmentStatus } from "@prisma/client";
import { summarizeCourseProgress, type CourseProgressSummary } from "./dashboard";
import { prisma } from "./prisma";

// Завантаження даних особистого кабінету (Епік 2) з БД. Уся обчислювальна логіка —
// у чистому src/lib/dashboard.ts.

export interface DashboardCourse {
  enrollmentId: string;
  status: EnrollmentStatus;
  enrolledAt: Date;
  courseId: string;
  title: string;
  imageUrl: string | null;
  instructorName: string | null;
  progress: CourseProgressSummary;
}

export interface DashboardCertificate {
  id: string;
  courseId: string;
  certificateNumber: string;
  issuedAt: Date;
  courseTitle: string;
}

export interface DashboardData {
  courses: DashboardCourse[];
  certificates: DashboardCertificate[];
  /** false — БД недоступна; сторінка показує порожній стан з попередженням. */
  loaded: boolean;
}

export async function loadDashboardData(userId: string): Promise<DashboardData> {
  try {
    const [enrollments, completions, certificates] = await Promise.all([
      prisma.enrollment.findMany({
        where: { userId },
        orderBy: { enrolledAt: "desc" },
        select: {
          id: true,
          status: true,
          enrolledAt: true,
          course: {
            select: {
              id: true,
              title: true,
              imageUrl: true,
              instructor: { select: { fullName: true } },
              modules: {
                orderBy: { orderIndex: "asc" },
                select: {
                  id: true,
                  lessons: { orderBy: { orderIndex: "asc" }, select: { id: true } },
                },
              },
            },
          },
        },
      }),
      prisma.lessonCompletion.findMany({ where: { userId }, select: { lessonId: true } }),
      prisma.certificate.findMany({
        where: { userId },
        orderBy: { issuedAt: "desc" },
        select: {
          id: true,
          certificateNumber: true,
          issuedAt: true,
          course: { select: { id: true, title: true } },
        },
      }),
    ]);

    const completedLessonIds = completions.map((completion) => completion.lessonId);

    return {
      loaded: true,
      courses: enrollments.map((enrollment) => ({
        enrollmentId: enrollment.id,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt,
        courseId: enrollment.course.id,
        title: enrollment.course.title,
        imageUrl: enrollment.course.imageUrl,
        instructorName: enrollment.course.instructor?.fullName ?? null,
        progress: summarizeCourseProgress(
          enrollment.course.modules.map((module) => ({
            id: module.id,
            lessonIds: module.lessons.map((lesson) => lesson.id),
          })),
          completedLessonIds,
        ),
      })),
      certificates: certificates.map((certificate) => ({
        id: certificate.id,
        courseId: certificate.course.id,
        certificateNumber: certificate.certificateNumber,
        issuedAt: certificate.issuedAt,
        courseTitle: certificate.course.title,
      })),
    };
  } catch (error) {
    console.error("[dashboard] Не вдалося завантажити дані кабінету:", error);
    return { loaded: false, courses: [], certificates: [] };
  }
}
