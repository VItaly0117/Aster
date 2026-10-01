import { Prisma } from "@prisma/client";
import { checkAdminUserAction, toUserUpdateData, type AdminUserAction, type AdminUserRuleResult, type AdminUserTarget } from "./admin-user-rules";
import { resolvePageWindow, type PageWindow } from "./pagination";
import { summarizeUserLearning } from "./admin-user-profile";
import { prisma } from "./prisma";
import { toUserWhereInput, type AdminUserRow, type UserFilters } from "./users";

// Доступ до БД для /admin/users (Епік 13). Правила — у чистому src/lib/admin-user-rules.ts.

export const ADMIN_USERS_PAGE_SIZE = 20;

export interface AdminUserListRow extends AdminUserRow {
  createdAt: Date;
}

export type AdminUserListResult =
  | { loaded: true; users: AdminUserListRow[]; window: PageWindow }
  | { loaded: false; users: []; window: PageWindow };

export async function loadAdminUsers(filters: UserFilters, page: number): Promise<AdminUserListResult> {
  const where = toUserWhereInput(filters) satisfies Prisma.UserWhereInput;
  try {
    const total = await prisma.user.count({ where });
    const window = resolvePageWindow(total, page, ADMIN_USERS_PAGE_SIZE);
    const users = await prisma.user.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: window.skip,
      take: window.take,
      select: { id: true, email: true, firstName: true, lastName: true, role: true, isBlocked: true, createdAt: true },
    });
    return { loaded: true, users, window };
  } catch (error) {
    console.error("[admin/users] Не вдалося завантажити користувачів:", error);
    return { loaded: false, users: [], window: resolvePageWindow(0, 1, ADMIN_USERS_PAGE_SIZE) };
  }
}

/**
 * Apply a role/block change atomically.
 *
 * Спершу SELECT ... FOR UPDATE блокує рядки всіх активних адмінів (у фіксованому порядку —
 * без дедлоків), потім рядок цілі. Паралельна транзакція, що теж хоче зняти адміна, чекає
 * на ці блокування, а після коміту першої Postgres (Read Committed) перечитує рядки й уже
 * не бачить знятого адміна серед активних — тож двоє адмінів не можуть одночасно
 * розжалувати одне одного й лишити систему без адміністратора.
 */
export async function applyAdminUserAction(
  actorId: string,
  targetId: string,
  action: AdminUserAction,
): Promise<AdminUserRuleResult> {
  return prisma.$transaction(async (tx) => {
    const activeAdmins = await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM "users" WHERE role = 'ADMIN' AND "isBlocked" = false ORDER BY id FOR UPDATE`;
    const targets = await tx.$queryRaw<AdminUserTarget[]>`
      SELECT id, role::text AS role, "isBlocked" FROM "users" WHERE id = ${targetId} FOR UPDATE`;

    const decision = checkAdminUserAction({
      actorId,
      target: targets[0] ?? null,
      action,
      activeAdminCount: activeAdmins.length,
    });
    if (decision.ok && decision.changed) {
      await tx.user.update({ where: { id: targetId }, data: toUserUpdateData(action) });
    }
    return decision;
  });
}

export async function loadAdminUserProfile(userId: string) {
  const [user, completions] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true, email: true, firstName: true, lastName: true, avatarUrl: true,
        role: true, isBlocked: true, createdAt: true,
        enrollments: {
          orderBy: { enrolledAt: "desc" },
          select: {
            status: true, enrolledAt: true, paymentStatus: true,
            course: { select: { id: true, title: true, modules: { select: { _count: { select: { lessons: true } } } } } },
          },
        },
        certificates: {
          orderBy: { issuedAt: "desc" },
          select: { certificateNumber: true, issuedAt: true, course: { select: { title: true } } },
        },
        _count: { select: { testAttempts: true, assignmentAnswers: true, reviews: true } },
      },
    }),
    prisma.lessonCompletion.findMany({ where: { userId }, select: { lesson: { select: { module: { select: { courseId: true } } } } } }),
  ]);
  if (!user) {
    return null;
  }
  const completedByCourse = new Map<string, number>();
  for (const { lesson } of completions) {
    const courseId = lesson.module.courseId;
    completedByCourse.set(courseId, (completedByCourse.get(courseId) ?? 0) + 1);
  }
  const learning = summarizeUserLearning(
    user.enrollments.map(({ status, course }) => ({
      courseId: course.id,
      status,
      completedLessons: completedByCourse.get(course.id) ?? 0,
      totalLessons: course.modules.reduce((sum, module) => sum + module._count.lessons, 0),
    })),
  );
  return { user, learning };
}
