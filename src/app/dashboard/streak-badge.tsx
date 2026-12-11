import { Flame } from "lucide-react";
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

  const active = streak.current > 0;
  return (
    <div className="mt-4 flex items-center gap-4 rounded-card bg-warning-soft px-5 py-3.5 text-warning">
      <span aria-hidden="true" className={`relative flex size-11 shrink-0 items-center justify-center rounded-full bg-surface ${active ? "" : "opacity-60"}`}>
        <Flame className={`size-6 ${active ? "flame-flicker fill-current" : ""}`} strokeWidth={1.75} />
        {active && (
          <span className="pop-in absolute -right-1.5 -top-1.5 flex min-w-5 items-center justify-center rounded-full bg-warning px-1 text-[11px] font-bold leading-5 text-surface [animation-delay:0.3s]">
            {streak.current}
          </span>
        )}
      </span>
      <p className="text-sm" data-testid="streak">
        {active ? (
          <>
            <strong>Learning streak: {formatCount(streak.current, DAY_FORMS)} in a row.</strong>{" "}
            {streak.activeToday ? "Today is already counted." : "Complete a lesson today to keep your streak going."}
          </>
        ) : (
          <>Start a learning streak: complete a lesson today.</>
        )}
        {streak.longest > streak.current && <> Best streak: {formatCount(streak.longest, DAY_FORMS)}.</>}
      </p>
    </div>
  );
}
