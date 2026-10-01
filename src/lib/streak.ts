const MS_PER_MINUTE = 60_000;
const MS_PER_DAY = 86_400_000;

export function calculateLearningStreak(
  dates: Date[],
  now: Date,
  utcOffsetMinutes = 0
): { current: number; longest: number; activeToday: boolean } {
  // Зсуваємо час для визначення "локальної" доби, щоб активність у різних часових поясах зараховувалась коректно
  const getLocalDay = (timeMs: number): number =>
    Math.floor((timeMs + utcOffsetMinutes * MS_PER_MINUTE) / MS_PER_DAY);

  const nowTime = now.getTime();
  const nowDay = getLocalDay(nowTime);

  // Ігноруємо некоректні дані та активність "з майбутнього" для захисту від помилок на клієнті
  const validPastTimes = dates
    .map((d) => d.getTime())
    .filter((t) => !Number.isNaN(t) && t <= nowTime);

  if (validPastTimes.length === 0) {
    return { current: 0, longest: 0, activeToday: false };
  }

  // Прибираємо дублікати та сортуємо від найновіших днів до найстаріших для зручності підрахунку
  const uniqueDays = Array.from(new Set(validPastTimes.map(getLocalDay))).sort(
    (a, b) => b - a
  );

  const activeToday = uniqueDays[0] === nowDay;

  let current = 0;
  // Допускаємо відсутність активності сьогодні, серія переривається лише через повний пропущений день
  if (uniqueDays[0] >= nowDay - 1) {
    current = 1;
    for (let i = 1; i < uniqueDays.length; i++) {
      if (uniqueDays[i] === uniqueDays[i - 1] - 1) {
        current++;
      } else {
        break;
      }
    }
  }

  let longest = 1;
  let currentRun = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    if (uniqueDays[i] === uniqueDays[i - 1] - 1) {
      currentRun++;
    } else {
      currentRun = 1;
    }
    
    if (currentRun > longest) {
      longest = currentRun;
    }
  }

  return { current, longest, activeToday };
}
