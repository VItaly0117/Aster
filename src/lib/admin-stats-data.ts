import { prisma } from "./prisma";
import { rankCourseCounts, type CourseEnrollmentCount } from "./stats";

// Дані дашборду адміністратора (Епік 15). Лише агрегатні запити (count/groupBy) —
// жодного вивантаження таблиць цілком.

export const TOP_COURSES_LIMIT = 5;
const RECENT_USERS_LIMIT = 5;

export interface AdminDashboardStats {
  users: number;
  students: number;
  publishedCourses: number;
  draftCourses: number;
  enrollments: number;
  completedEnrollments: number;
  certificates: number;
  topCourses: CourseEnrollmentCount[];
  recentUsers: { id: string; firstName: string; lastName: string; email: string; role: "STUDENT" | "ADMIN"; createdAt: Date }[];
}

export async function loadAdminDashboardStats(): Promise<AdminDashboardStats | null> {
  try {
    const [users, students, coursesByStatus, enrollments, completedEnrollments, certificates, enrollmentsByCourse, recentUsers] =
      await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { role: "STUDENT" } }),
        prisma.course.groupBy({ by: ["isPublished"], _count: { _all: true } }),
        prisma.enrollment.count(),
        prisma.enrollment.count({ where: { status: "COMPLETED" } }),
        prisma.certificate.count(),
        prisma.enrollment.groupBy({ by: ["courseId"], _count: { _all: true } }),
        prisma.user.findMany({
          orderBy: { createdAt: "desc" },
          take: RECENT_USERS_LIMIT,
          select: { id: true, firstName: true, lastName: true, email: true, role: true, createdAt: true },
        }),
      ]);

    const counts = enrollmentsByCourse.map((row) => ({ courseId: row.courseId, count: row._count._all }));
    // Назви лише для курсів, що мають записи; порядок — для стабільного tie-break у рейтингу.
    const courses = await prisma.course.findMany({
      where: { id: { in: counts.map((row) => row.courseId) } },
      orderBy: { title: "asc" },
      select: { id: true, title: true },
    });

    const countByStatus = (published: boolean) =>
      coursesByStatus.find((row) => row.isPublished === published)?._count._all ?? 0;

    return {
      users,
      students,
      publishedCourses: countByStatus(true),
      draftCourses: countByStatus(false),
      enrollments,
      completedEnrollments,
      certificates,
      topCourses: rankCourseCounts(counts, courses, TOP_COURSES_LIMIT),
      recentUsers,
    };
  } catch (error) {
    console.error("[admin] Не вдалося завантажити статистику:", error);
    return null;
  }
}
