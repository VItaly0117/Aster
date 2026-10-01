import { describe, expect, it } from "vitest";
import { calculateLearningStreak } from "./streak";

const now = new Date("2026-09-30T12:00:00Z");
const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000);

describe("calculateLearningStreak", () => {
  it("без активності: нулі", () => {
    expect(calculateLearningStreak([], now)).toEqual({ current: 0, longest: 0, activeToday: false });
  });

  it("активність лише сьогодні: серія 1", () => {
    expect(calculateLearningStreak([daysAgo(0)], now)).toEqual({ current: 1, longest: 1, activeToday: true });
  });

  it("сьогодні + вчора + позавчора: серія 3", () => {
    const result = calculateLearningStreak([daysAgo(0), daysAgo(1), daysAgo(2)], now);
    expect(result).toEqual({ current: 3, longest: 3, activeToday: true });
  });

  it("активність була вчора, а сьогодні ще ні: серія не обривається", () => {
    expect(calculateLearningStreak([daysAgo(1), daysAgo(2)], now)).toEqual({
      current: 2,
      longest: 2,
      activeToday: false,
    });
  });

  it("остання активність позавчора: поточна серія 0, але longest зберігається", () => {
    expect(calculateLearningStreak([daysAgo(2)], now)).toEqual({ current: 0, longest: 1, activeToday: false });
  });

  it("кілька подій за один день рахуються як один день", () => {
    const sameDay = [new Date("2026-09-30T01:00:00Z"), new Date("2026-09-30T09:00:00Z"), daysAgo(1)];
    expect(calculateLearningStreak(sameDay, now).current).toBe(2);
  });

  it("longest може бути більшим за поточну серію", () => {
    const dates = [daysAgo(0), daysAgo(10), daysAgo(9), daysAgo(8)];
    expect(calculateLearningStreak(dates, now)).toEqual({ current: 1, longest: 3, activeToday: true });
  });

  it("порядок вхідних дат не важливий", () => {
    const result = calculateLearningStreak([daysAgo(2), daysAgo(0), daysAgo(1)], now);
    expect(result.current).toBe(3);
  });

  it("події з майбутнього ігноруються", () => {
    const future = new Date(now.getTime() + 3 * 86_400_000);
    expect(calculateLearningStreak([future], now)).toEqual({ current: 0, longest: 0, activeToday: false });
  });

  it("враховує зсув часового поясу (хвилини від UTC)", () => {
    const lateNow = new Date("2026-09-30T22:30:00Z"); // у UTC+3 це вже 1 жовтня 01:30
    // 21:30Z = 1 жовтня 00:30 за UTC+3 → той самий локальний день, що й now
    expect(calculateLearningStreak([new Date("2026-09-30T21:30:00Z")], lateNow, 180).activeToday).toBe(true);
    // 20:30Z = 30 вересня 23:30 за UTC+3 → вчора
    const yesterdayOnly = calculateLearningStreak([new Date("2026-09-30T20:30:00Z")], lateNow, 180);
    expect(yesterdayOnly.activeToday).toBe(false);
    expect(yesterdayOnly.current).toBe(1);
  });
});
