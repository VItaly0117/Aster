import { prisma } from "@/lib/prisma";
import { formatCount } from "@/lib/plural";
import { calculateLearningStreak } from "@/lib/streak";
import { getUtcOffsetMinutes } from "@/lib/timezone";

// Серія навчальних днів поспіль (мотивація на дашборді). Активність = завершений урок або
// складений тест; «день» рахується за київським часом. Блок другорядний: при збої БД не показуємо.

const DAY_FORMS: [string, string] = ["day", "days"];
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
    console.error("[dashboard] Failed to calculate the learning streak:", error);
    return null;
  }

  return (
    <p className="mt-4 rounded-control border border-orange-200 bg-orange-50 px-3 py-2 text-sm text-orange-900" data-testid="streak">
      {streak.current > 0 ? (
        <>
          <strong>Learning streak: {formatCount(streak.current, DAY_FORMS)} in a row.</strong>{" "}
          {streak.activeToday ? "Today is already counted." : "Complete a lesson today to keep your streak going."}
        </>
      ) : (
        <>Start a learning streak: complete a lesson today.</>
      )}
      {streak.longest > streak.current && <> Best streak: {formatCount(streak.longest, DAY_FORMS)}.</>}
    </p>
  );
}
