import { describe, expect, it } from "vitest";
import { generateCertificateNumber } from "./certificate";

// Тести — специфікація для Епіка 11 "Сертифікати" (docs/07-task-backlog.md).
// ТЗ вимагає лише унікальний номер; формат довільний — фіксуємо власний.

describe("generateCertificateNumber", () => {
  it("formats year/month/day with leading zeros and sequence padded to 6 digits", () => {
    const issuedAt = new Date(2026, 8, 29); // 29 вересня 2026 (місяці в JS з 0)
    expect(generateCertificateNumber(issuedAt, 42)).toBe("PROM-20260929-000042");
  });

  it("pads single-digit month and day", () => {
    const issuedAt = new Date(2026, 0, 5); // 5 січня 2026
    expect(generateCertificateNumber(issuedAt, 7)).toBe("PROM-20260105-000007");
  });

  it("pads sequence 1 to six digits", () => {
    const issuedAt = new Date(2026, 5, 1);
    expect(generateCertificateNumber(issuedAt, 1)).toBe("PROM-20260601-000001");
  });

  it("does not truncate a sequence longer than 6 digits", () => {
    const issuedAt = new Date(2026, 0, 5);
    expect(generateCertificateNumber(issuedAt, 1234567)).toBe("PROM-20260105-1234567");
  });

  it("throws for a zero sequence", () => {
    expect(() => generateCertificateNumber(new Date(2026, 0, 1), 0)).toThrow(
      "sequence must be a positive integer",
    );
  });

  it("throws for a negative sequence", () => {
    expect(() => generateCertificateNumber(new Date(2026, 0, 1), -3)).toThrow(
      "sequence must be a positive integer",
    );
  });

  it("throws for a non-integer sequence", () => {
    expect(() => generateCertificateNumber(new Date(2026, 0, 1), 1.5)).toThrow(
      "sequence must be a positive integer",
    );
  });
});
