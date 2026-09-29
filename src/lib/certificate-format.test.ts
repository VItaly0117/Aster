import { describe, expect, it } from "vitest";
import { isValidCertificateNumberFormat } from "./certificate-format";

// Тести — специфікація для перевірки формату сертифіката (Епік 11, docs/07-task-backlog.md).
// Формат задано в src/lib/certificate.ts: PROM-{YYYYMMDD}-{sequence, 6+ цифр}.
// Ця функція лише перевіряє СИНТАКСИС рядка, введеного користувачем на сторінці
// перевірки сертифіката — реальне існування сертифіката перевіряється в БД окремо.

describe("isValidCertificateNumberFormat", () => {
  it("accepts a well-formed certificate number", () => {
    expect(isValidCertificateNumberFormat("PROM-20260929-000042")).toBe(true);
  });

  it("accepts a sequence longer than 6 digits", () => {
    expect(isValidCertificateNumberFormat("PROM-20260105-1234567")).toBe(true);
  });

  it("rejects a sequence shorter than 6 digits", () => {
    expect(isValidCertificateNumberFormat("PROM-20260105-42")).toBe(false);
  });

  it("rejects a wrong prefix", () => {
    expect(isValidCertificateNumberFormat("CERT-20260929-000042")).toBe(false);
  });

  it("rejects a lowercase prefix (case-sensitive)", () => {
    expect(isValidCertificateNumberFormat("prom-20260929-000042")).toBe(false);
  });

  it("rejects a date part that isn't exactly 8 digits", () => {
    expect(isValidCertificateNumberFormat("PROM-2026929-000042")).toBe(false);
    expect(isValidCertificateNumberFormat("PROM-202609299-000042")).toBe(false);
  });

  it("rejects missing segments or extra dashes", () => {
    expect(isValidCertificateNumberFormat("PROM-20260929")).toBe(false);
    expect(isValidCertificateNumberFormat("PROM-20260929-000042-extra")).toBe(false);
    expect(isValidCertificateNumberFormat("")).toBe(false);
  });

  it("rejects surrounding whitespace (caller must trim before calling)", () => {
    expect(isValidCertificateNumberFormat(" PROM-20260929-000042 ")).toBe(false);
  });

  it("rejects non-digit characters in the date or sequence parts", () => {
    expect(isValidCertificateNumberFormat("PROM-2026092X-000042")).toBe(false);
    expect(isValidCertificateNumberFormat("PROM-20260929-00004X")).toBe(false);
  });
});
