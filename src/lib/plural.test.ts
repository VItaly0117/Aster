import { describe, expect, it } from "vitest";
import { formatCountUk, pluralizeUk } from "./plural";

const COURSE: [string, string, string] = ["курс", "курси", "курсів"];

describe("pluralizeUk", () => {
  it("1, 21, 31, 101 → форма «один»", () => {
    for (const n of [1, 21, 31, 101, 1001]) expect(pluralizeUk(n, COURSE)).toBe("курс");
  });

  it("2–4, 22–24, 102 → форма «кілька»", () => {
    for (const n of [2, 3, 4, 22, 23, 24, 102, 104]) expect(pluralizeUk(n, COURSE)).toBe("курси");
  });

  it("0, 5–20, 25–30, 100 → форма «багато»", () => {
    for (const n of [0, 5, 9, 10, 15, 20, 25, 30, 100]) expect(pluralizeUk(n, COURSE)).toBe("курсів");
  });

  it("11–14 і 111–114 — виняток, завжди «багато»", () => {
    for (const n of [11, 12, 13, 14, 111, 112, 113, 114]) expect(pluralizeUk(n, COURSE)).toBe("курсів");
  });

  it("від'ємні числа рахуються за модулем", () => {
    expect(pluralizeUk(-1, COURSE)).toBe("курс");
    expect(pluralizeUk(-3, COURSE)).toBe("курси");
    expect(pluralizeUk(-11, COURSE)).toBe("курсів");
  });

  it("дробові та нечислові значення дають форму «багато»", () => {
    expect(pluralizeUk(1.5, COURSE)).toBe("курсів");
    expect(pluralizeUk(Number.NaN, COURSE)).toBe("курсів");
    expect(pluralizeUk(Number.POSITIVE_INFINITY, COURSE)).toBe("курсів");
  });
});

describe("formatCountUk", () => {
  it("склеює число з правильною формою через пробіл", () => {
    expect(formatCountUk(1, COURSE)).toBe("1 курс");
    expect(formatCountUk(3, COURSE)).toBe("3 курси");
    expect(formatCountUk(12, COURSE)).toBe("12 курсів");
    expect(formatCountUk(21, ["урок", "уроки", "уроків"])).toBe("21 урок");
  });
});
