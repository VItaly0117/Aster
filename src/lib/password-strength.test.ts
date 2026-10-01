import { describe, expect, it } from "vitest";
import { evaluatePasswordStrength, passwordMeterView } from "./password-strength";

describe("evaluatePasswordStrength", () => {
  it("порожній пароль: оцінка 0", () => {
    const result = evaluatePasswordStrength("");
    expect(result.score).toBe(0);
    expect(result.label).toBe("Дуже слабкий");
  });

  it("оцінка = кількість виконаних критеріїв (довжина ≥8, ≥12, великі+малі, цифра, символ), максимум 4", () => {
    expect(evaluatePasswordStrength("abcdefgh").score).toBe(1);
    expect(evaluatePasswordStrength("abcdefghijkl").score).toBe(2);
    expect(evaluatePasswordStrength("Password1").score).toBe(3);
    expect(evaluatePasswordStrength("Tr0ub4dor&3x").score).toBe(4);
  });

  it("пароль коротший за 8 символів має оцінку не вище 1", () => {
    expect(evaluatePasswordStrength("Ab1!").score).toBe(1);
    expect(evaluatePasswordStrength("abc").score).toBe(0);
  });

  it("поширені паролі отримують 0 незалежно від регістру", () => {
    expect(evaluatePasswordStrength("password").score).toBe(0);
    expect(evaluatePasswordStrength("PASSWORD").score).toBe(0);
    expect(evaluatePasswordStrength("12345678").score).toBe(0);
    expect(evaluatePasswordStrength("qwerty123").score).toBe(0);
  });

  it("пароль, що містить дані користувача (≥3 символи), має оцінку не вище 1", () => {
    expect(evaluatePasswordStrength("Ivan12345678!", ["Ivan"]).score).toBe(1);
    expect(evaluatePasswordStrength("Ivan12345678!", ["Iv"]).score).toBe(4);
    expect(evaluatePasswordStrength("IVAN12345678!", ["ivan"]).score).toBe(1);
  });

  it("мітки відповідають оцінці", () => {
    expect(evaluatePasswordStrength("password").label).toBe("Дуже слабкий");
    expect(evaluatePasswordStrength("abcdefgh").label).toBe("Слабкий");
    expect(evaluatePasswordStrength("abcdefghijkl").label).toBe("Задовільний");
    expect(evaluatePasswordStrength("Password1").label).toBe("Добрий");
    expect(evaluatePasswordStrength("Tr0ub4dor&3x").label).toBe("Надійний");
  });

  it("поради вказують, чого бракує", () => {
    const short = evaluatePasswordStrength("abc").suggestions;
    expect(short).toContain("Використайте щонайменше 8 символів");
    expect(short).toContain("Додайте великі та малі літери");
    expect(short).toContain("Додайте цифру");
    expect(short).toContain("Додайте спеціальний символ");

    expect(evaluatePasswordStrength("password").suggestions).toContain("Цей пароль занадто поширений");
    expect(evaluatePasswordStrength("Ivan12345678!", ["Ivan"]).suggestions).toContain(
      "Не використовуйте ім'я чи email у паролі",
    );
  });

  it("для надійного пароля порад немає", () => {
    expect(evaluatePasswordStrength("Tr0ub4dor&3x").suggestions).toEqual([]);
  });
});

describe("evaluatePasswordStrength with Cyrillic", () => {
  it("counts Ukrainian letters as letters with case, not as symbols", () => {
    expect(evaluatePasswordStrength("Слоненятко7").suggestions).toEqual(["Додайте спеціальний символ"]);
    expect(evaluatePasswordStrength("слоненятко7!").suggestions).toEqual(["Додайте великі та малі літери"]);
  });
});

describe("passwordMeterView", () => {
  it("shows nothing until the user starts typing", () => {
    expect(passwordMeterView("")).toBeNull();
  });

  it("maps the score to a bar width, label and the first suggestion", () => {
    expect(passwordMeterView("abcDEF1")).toEqual({ score: 1, label: "Слабкий", percent: 40, hint: "Використайте щонайменше 8 символів" });
    expect(passwordMeterView("Str0ng!Passw0rd")).toEqual({ score: 4, label: "Надійний", percent: 100, hint: null });
  });

  it("passes the user's name and email to the evaluation", () => {
    expect(passwordMeterView("Ivanenko2026!", ["ivanenko"])?.hint).toBe("Не використовуйте ім'я чи email у паролі");
  });
});
