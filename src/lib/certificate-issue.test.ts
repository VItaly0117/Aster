import { describe, expect, it } from "vitest";
import {
  MAX_CERTIFICATE_ISSUE_ATTEMPTS,
  decideCertificateIssue,
  isUniqueConstraintError,
  shouldRetryCertificateIssue,
} from "./certificate-issue";
import { isValidCertificateNumberFormat } from "./certificate-format";

// Тести — специфікація для видачі сертифіката (Епік 11, docs/07-task-backlog.md).

const now = new Date(2026, 8, 29, 12, 0, 0); // 29.09.2026, локальний час — як у generateCertificateNumber

describe("decideCertificateIssue", () => {
  it("reuses an existing certificate for the course instead of issuing a second one", () => {
    expect(
      decideCertificateIssue({ existingCertificateNumber: "PROM-20260101-000007", certificateCount: 40, attempt: 0, now }),
    ).toEqual({ type: "existing", certificateNumber: "PROM-20260101-000007" });
  });

  it("creates the next sequence number (count + 1) on the first attempt", () => {
    expect(decideCertificateIssue({ existingCertificateNumber: null, certificateCount: 41, attempt: 0, now })).toEqual({
      type: "create",
      certificateNumber: "PROM-20260929-000042",
    });
  });

  it("takes the following sequence on each retry after a number clash", () => {
    const numbers = [0, 1, 2].map(
      (attempt) =>
        decideCertificateIssue({ existingCertificateNumber: null, certificateCount: 0, attempt, now }).certificateNumber,
    );
    expect(numbers).toEqual(["PROM-20260929-000001", "PROM-20260929-000002", "PROM-20260929-000003"]);
  });

  it("produces numbers that pass the public verification format check", () => {
    const { certificateNumber } = decideCertificateIssue({
      existingCertificateNumber: null,
      certificateCount: 123,
      attempt: 0,
      now,
    });
    expect(isValidCertificateNumberFormat(certificateNumber)).toBe(true);
  });
});

describe("isUniqueConstraintError", () => {
  it("recognizes a Prisma P2002 error", () => {
    expect(isUniqueConstraintError({ code: "P2002", meta: { target: ["certificateNumber"] } })).toBe(true);
  });

  it("ignores other errors", () => {
    expect(isUniqueConstraintError({ code: "P2025" })).toBe(false);
    expect(isUniqueConstraintError(new Error("connection refused"))).toBe(false);
    expect(isUniqueConstraintError(null)).toBe(false);
  });
});

describe("shouldRetryCertificateIssue", () => {
  const clash = { code: "P2002" };

  it("retries a number clash while attempts remain", () => {
    expect(shouldRetryCertificateIssue(clash, 0)).toBe(true);
    expect(shouldRetryCertificateIssue(clash, MAX_CERTIFICATE_ISSUE_ATTEMPTS - 2)).toBe(true);
  });

  it("stops after the maximum number of attempts (5 tries in total)", () => {
    expect(MAX_CERTIFICATE_ISSUE_ATTEMPTS).toBe(5);
    expect(shouldRetryCertificateIssue(clash, MAX_CERTIFICATE_ISSUE_ATTEMPTS - 1)).toBe(false);
  });

  it("never retries errors other than a unique clash", () => {
    expect(shouldRetryCertificateIssue(new Error("db down"), 0)).toBe(false);
  });
});
