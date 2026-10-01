import { describe, expect, it } from "vitest";
import { normalizeSearchText, rankCourses } from "./search-rank";

describe("normalizeSearchText", () => {
  it("нижній регістр, обрізка та стиснення пробілів", () => {
    expect(normalizeSearchText("  Привіт,   СВІТ ")).toBe("привіт, світ");
  });

  it("прибирає апострофи всіх видів і зводить ґ до г", () => {
    expect(normalizeSearchText("Об’єкт Об'єкт Обʼєкт")).toBe("обєкт обєкт обєкт");
    expect(normalizeSearchText("Ґанок")).toBe("ганок");
  });

  it("прибирає невидимі символи нульової ширини", () => {
    expect(normalizeSearchText("Py​thon﻿")).toBe("python");
  });

  it("нечасті вхідні значення не ламають функцію", () => {
    expect(normalizeSearchText("")).toBe("");
    expect(normalizeSearchText("   ")).toBe("");
  });
});

const courses = [
  { id: "a", title: "Основи Python", shortDescription: "Вступ до програмування", categoryName: "Програмування" },
  { id: "b", title: "Python для початківців", shortDescription: "Перші кроки", categoryName: "Програмування" },
  { id: "c", title: "Дизайн інтерфейсів", shortDescription: "Використовуємо Python у дизайні", categoryName: "IT" },
  { id: "d", title: "Об'єктно-орієнтоване програмування", shortDescription: "ООП на практиці", categoryName: null },
];

describe("rankCourses", () => {
  it("порожній або пробільний запит повертає курси в початковому порядку", () => {
    expect(rankCourses("", courses).map((c) => c.id)).toEqual(["a", "b", "c", "d"]);
    expect(rankCourses("   ", courses).map((c) => c.id)).toEqual(["a", "b", "c", "d"]);
  });

  it("назва, що починається із запиту, вище за збіг на початку іншого слова назви, а той вище за збіг в описі", () => {
    expect(rankCourses("python", courses).map((c) => c.id)).toEqual(["b", "a", "c"]);
  });

  it("усі слова запиту мають зустрітися (І-логіка), хоч і в різних полях", () => {
    expect(rankCourses("python дизайн", courses).map((c) => c.id)).toEqual(["c"]);
  });

  it("курс без жодного збігу відкидається", () => {
    expect(rankCourses("zzz", courses)).toEqual([]);
  });

  it("шукає крізь апострофи та регістр", () => {
    expect(rankCourses("ОБЄКТ", courses).map((c) => c.id)).toEqual(["d"]);
  });

  it("збіг у назві категорії теж працює, але слабший за опис і назву", () => {
    const list = [
      { id: "x", title: "Курс А", shortDescription: "Опис", categoryName: "Маркетинг" },
      { id: "y", title: "Курс Б", shortDescription: "Про маркетинг", categoryName: null },
      { id: "z", title: "Маркетинг для всіх", shortDescription: "Опис", categoryName: null },
    ];
    expect(rankCourses("маркетинг", list).map((c) => c.id)).toEqual(["z", "y", "x"]);
  });

  it("при однаковій оцінці сортує за назвою (українська колація), не мутує вхідний масив", () => {
    const list = [
      { id: "b", title: "Бета Python", shortDescription: "", categoryName: null },
      { id: "a", title: "Альфа Python", shortDescription: "", categoryName: null },
    ];
    const copy = [...list];
    expect(rankCourses("python", list).map((c) => c.id)).toEqual(["a", "b"]);
    expect(list).toEqual(copy);
  });

  it("зберігає додаткові поля елементів", () => {
    const list = [{ id: "q", title: "Python", shortDescription: "", categoryName: null, price: 100 }];
    expect(rankCourses("python", list)[0].price).toBe(100);
  });
});
