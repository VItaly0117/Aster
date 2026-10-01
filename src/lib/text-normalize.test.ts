import { describe, expect, it } from "vitest";
import { normalizeUserText } from "./text-normalize";

describe("normalizeUserText", () => {
  it("обрізає краї та стискає пробіли й табуляції в один пробіл", () => {
    expect(normalizeUserText("  a \t  b  ")).toBe("a b");
  });

  it("за замовчуванням (один рядок) переноси стають пробілом", () => {
    expect(normalizeUserText("a\n\nb\r\nc")).toBe("a b c");
  });

  it("multiline зберігає переноси: \\r\\n → \\n, 3+ переноси → 2, пробіли в кінці рядків прибираються", () => {
    expect(normalizeUserText("a  \r\n\r\n\r\n\r\nb", { multiline: true })).toBe("a\n\nb");
    expect(normalizeUserText("рядок 1 \nрядок 2", { multiline: true })).toBe("рядок 1\nрядок 2");
  });

  it("прибирає керівні символи", () => {
    expect(normalizeUserText("a\u0000b\u0007c\u007Fd")).toBe("abcd");
  });

  it("прибирає невидимі символи нульової ширини та bidi-підміну напрямку", () => {
    expect(normalizeUserText("a​b‮c﻿d⁦e⁩f")).toBe("abcdef");
  });

  it("зводить до форми NFC", () => {
    expect(normalizeUserText("é")).toBe("é");
  });

  it("maxLength рахує символи Unicode (не розрізає емодзі) і після обрізання знову робить trim", () => {
    expect(normalizeUserText("😀😀😀", { maxLength: 2 })).toBe("😀😀");
    expect(normalizeUserText("ab  cd", { maxLength: 3 })).toBe("ab");
  });

  it("не рядок → порожній рядок", () => {
    expect(normalizeUserText(undefined)).toBe("");
    expect(normalizeUserText(null)).toBe("");
    expect(normalizeUserText(42)).toBe("");
    expect(normalizeUserText({})).toBe("");
  });

  it("звичайний текст не змінюється", () => {
    expect(normalizeUserText("Привіт, світе! Це курс №1.")).toBe("Привіт, світе! Це курс №1.");
  });
});
