import { describe, expect, it } from "vitest";
import { MAX_SUBMISSION_LENGTH, validateSubmission } from "./assignments";

// Тести — специфікація для Епіка 10 "Практичні завдання" (docs/07-task-backlog.md):
// поле відповіді + кнопка "Надіслати".

describe("validateSubmission", () => {
  it("exposes a maximum length of 5000 characters", () => {
    expect(MAX_SUBMISSION_LENGTH).toBe(5000);
  });

  it("accepts a normal answer and returns it trimmed", () => {
    expect(validateSubmission("  print(sum([1,2,3]) / 3)  ")).toEqual({
      ok: true,
      value: "print(sum([1,2,3]) / 3)",
    });
  });

  it("rejects an empty string", () => {
    expect(validateSubmission("")).toEqual({ ok: false, error: "empty" });
  });

  it("rejects a whitespace-only string", () => {
    expect(validateSubmission("   \n\t ")).toEqual({ ok: false, error: "empty" });
  });

  it("accepts exactly 5000 characters", () => {
    const text = "a".repeat(5000);
    expect(validateSubmission(text)).toEqual({ ok: true, value: text });
  });

  it("rejects 5001 characters", () => {
    expect(validateSubmission("a".repeat(5001))).toEqual({ ok: false, error: "too_long" });
  });

  it("measures length after trimming", () => {
    const core = "a".repeat(5000);
    expect(validateSubmission(`   ${core}   `)).toEqual({ ok: true, value: core });
  });
});
