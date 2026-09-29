import { describe, expect, it } from "vitest";
import type { QuizQuestion } from "./quiz";
import { evaluateSubmission, parseSubmissionBody } from "./test-submission";

// Тести — специфікація для Епіка 9 "Тестування" (docs/07-task-backlog.md).
// ТЗ, розділ 13: після завершення показати кількість правильних/неправильних,
// відсоток і результат на кшталт "8/10 — 80%".

const questions: QuizQuestion[] = [
  {
    id: "q1",
    text: "Питання 1",
    allowMultiple: false,
    answers: [
      { id: "a1", text: "Варіант 1", isCorrect: true },
      { id: "a2", text: "Варіант 2", isCorrect: false },
    ],
  },
  {
    id: "q2",
    text: "Питання 2",
    allowMultiple: true,
    answers: [
      { id: "b1", text: "Варіант A", isCorrect: true },
      { id: "b2", text: "Варіант B", isCorrect: true },
      { id: "b3", text: "Варіант C", isCorrect: false },
    ],
  },
];

describe("evaluateSubmission", () => {
  it("scores a fully correct submission", () => {
    const result = evaluateSubmission(questions, { q1: ["a1"], q2: ["b1", "b2"] });
    expect(result.grade.correctCount).toBe(2);
    expect(result.grade.wrongCount).toBe(0);
    expect(result.grade.totalCount).toBe(2);
    expect(result.grade.percent).toBe(100);
    expect(result.resultLabel).toBe("2/2 — 100%");
  });

  it("scores a half-correct submission and reports per-question results in order", () => {
    const result = evaluateSubmission(questions, { q1: ["a1"], q2: ["b1"] });
    expect(result.grade.correctCount).toBe(1);
    expect(result.grade.wrongCount).toBe(1);
    expect(result.grade.percent).toBe(50);
    expect(result.resultLabel).toBe("1/2 — 50%");
    expect(result.grade.perQuestion).toEqual([
      { questionId: "q1", isCorrect: true },
      { questionId: "q2", isCorrect: false },
    ]);
  });

  it("counts skipped questions as wrong", () => {
    const result = evaluateSubmission(questions, {});
    expect(result.grade.correctCount).toBe(0);
    expect(result.grade.wrongCount).toBe(2);
    expect(result.resultLabel).toBe("0/2 — 0%");
  });

  it("ignores tampered answer ids that do not belong to the question", () => {
    const result = evaluateSubmission(questions, { q1: ["a1", "zzz"], q2: ["b1", "b2"] });
    expect(result.grade.correctCount).toBe(2);
    expect(result.resultLabel).toBe("2/2 — 100%");
  });

  it("treats multiple selections on a single-choice question as wrong", () => {
    const result = evaluateSubmission(questions, { q1: ["a1", "a2"], q2: ["b1", "b2"] });
    expect(result.grade.correctCount).toBe(1);
    expect(result.resultLabel).toBe("1/2 — 50%");
  });

  it("returns a zero result for a test with no questions", () => {
    const result = evaluateSubmission([], {});
    expect(result.grade.totalCount).toBe(0);
    expect(result.grade.percent).toBe(0);
    expect(result.resultLabel).toBe("0/0 — 0%");
  });
});

describe("parseSubmissionBody", () => {
  it("accepts a well-formed body and returns the answers map", () => {
    expect(parseSubmissionBody({ answers: { q1: ["a1"], q2: ["b1", "b2"] } })).toEqual({
      q1: ["a1"],
      q2: ["b1", "b2"],
    });
  });

  it("accepts an empty answers object", () => {
    expect(parseSubmissionBody({ answers: {} })).toEqual({});
  });

  it("rejects bodies that are not plain objects", () => {
    for (const body of [null, undefined, "x", 5, true, []]) {
      expect(parseSubmissionBody(body)).toBeNull();
    }
  });

  it("rejects a missing or non-object answers field", () => {
    expect(parseSubmissionBody({})).toBeNull();
    expect(parseSubmissionBody({ answers: null })).toBeNull();
    expect(parseSubmissionBody({ answers: [] })).toBeNull();
    expect(parseSubmissionBody({ answers: "q1" })).toBeNull();
  });

  it("rejects values that are not arrays of strings", () => {
    expect(parseSubmissionBody({ answers: { q1: "a1" } })).toBeNull();
    expect(parseSubmissionBody({ answers: { q1: [1] } })).toBeNull();
    expect(parseSubmissionBody({ answers: { q1: ["a1", null] } })).toBeNull();
  });

  it("allows up to 200 questions and rejects 201", () => {
    const build = (n: number) =>
      Object.fromEntries(Array.from({ length: n }, (_, i) => [`q${i}`, ["a"]]));
    expect(parseSubmissionBody({ answers: build(200) })).not.toBeNull();
    expect(parseSubmissionBody({ answers: build(201) })).toBeNull();
  });

  it("allows up to 50 ids per question and rejects 51", () => {
    const ids = (n: number) => Array.from({ length: n }, (_, i) => `a${i}`);
    expect(parseSubmissionBody({ answers: { q1: ids(50) } })).not.toBeNull();
    expect(parseSubmissionBody({ answers: { q1: ids(51) } })).toBeNull();
  });

  it("allows ids up to 100 characters and rejects longer ones", () => {
    expect(parseSubmissionBody({ answers: { q1: ["a".repeat(100)] } })).not.toBeNull();
    expect(parseSubmissionBody({ answers: { q1: ["a".repeat(101)] } })).toBeNull();
  });

  it("rejects a __proto__ key (prototype-pollution guard)", () => {
    const body: unknown = JSON.parse('{"answers":{"__proto__":["x"]}}');
    expect(parseSubmissionBody(body)).toBeNull();
  });
});
