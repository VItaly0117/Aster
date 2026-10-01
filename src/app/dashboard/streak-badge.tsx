import { prisma } from "@/lib/prisma";
import { formatCountUk } from "@/lib/plural";
import { calculateLearningStreak } from "@/lib/streak";
import { getUtcOffsetMinutes } from "@/lib/timezone";

// Серія навчальних днів поспіль (мотивація на дашборді). Активність = завершений урок або
// складений тест; «день» рахується за київським часом. Блок другорядний: при збої БД не показуємо.

const DAY_FORMS: [string, string, string] = ["день", "дні", "днів"];
const HISTORY_DAYS = 400;

export async function StreakBadge({ userId }: { userId: string }) {
  const now = new Date();
  const since = new Date(now.getTime() - HISTORY_DAYS * 86_400_000);
  let streak;
  try {
    const [completions, attempts] = await Promise.all([
      prisma.lessonCompletion.findMany({ where: { userId, completedAt: { gte: since } }, select: { completedAt: true } }),
      prisma.testAttempt.findMany({ where: { userId, passedAt: { gte: since } }, select: { passedAt: true } }),
    ]);
    streak = calculateLearningStreak(
      [...completions.map((row) => row.completedAt), ...attempts.map((row) => row.passedAt)],
      now,
      getUtcOffsetMinutes("Europe/Kyiv", now),
    );
  } catch (error) {
    console.error("[dashboard] Не вдалося порахувати серію днів:", error);
    return null;
  }

  return (
    <p className="mt-4 rounded border border-orange-200 bg-orange-50 px-3 py-2 text-sm text-orange-900 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-100" data-testid="streak">
      {streak.current > 0 ? (
        <>
          <strong>Серія навчання: {formatCountUk(streak.current, DAY_FORMS)} поспіль.</strong>{" "}
          {streak.activeToday ? "Сьогодні вже зараховано." : "Пройдіть урок сьогодні, щоб не перервати серію."}
        </>
      ) : (
        <>Почніть серію навчання — завершіть урок сьогодні.</>
      )}
      {streak.longest > streak.current && <> Найкраща серія: {formatCountUk(streak.longest, DAY_FORMS)}.</>}
    </p>
  );
}
