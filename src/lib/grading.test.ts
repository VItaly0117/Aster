import { describe, expect, it } from "vitest";
import { gradeTest, type GradedQuestionInput } from "./grading";

// Тести — специфікація для Епіка 9 "Тестування" (docs/07-task-backlog.md).
// ТЗ, розділ 13: "Результат: 8/10 — 80%".

describe("gradeTest", () => {
  it("marks a question correct when submitted answers exactly match correct answers", () => {
    const questions: GradedQuestionInput[] = [
      { questionId: "q1", correctAnswerIds: ["a1"], submittedAnswerIds: ["a1"] },
    ];
    const result = gradeTest(questions);
    expect(result.correctCount).toBe(1);
    expect(result.wrongCount).toBe(0);
    expect(result.totalCount).toBe(1);
    expect(result.percent).toBe(100);
  });

  it("marks a question wrong when the submitted answer is incorrect", () => {
    const questions: GradedQuestionInput[] = [
      { questionId: "q1", correctAnswerIds: ["a1"], submittedAnswerIds: ["a2"] },
    ];
    const result = gradeTest(questions);
    expect(result.correctCount).toBe(0);
    expect(result.wrongCount).toBe(1);
    expect(result.percent).toBe(0);
  });

  it("requires an exact set match for multi-answer questions (allowMultiple)", () => {
    const questions: GradedQuestionInput[] = [
      {
        questionId: "q1",
        correctAnswerIds: ["a1", "a2"],
        submittedAnswerIds: ["a2", "a1"], // порядок не має значення
      },
    ];
    const result = gradeTest(questions);
    expect(result.correctCount).toBe(1);
  });

  it("marks a multi-answer question wrong on a partial selection", () => {
    const questions: GradedQuestionInput[] = [
      { questionId: "q1", correctAnswerIds: ["a1", "a2"], submittedAnswerIds: ["a1"] },
    ];
    const result = gradeTest(questions);
    expect(result.correctCount).toBe(0);
    expect(result.wrongCount).toBe(1);
  });

  it("marks a multi-answer question wrong when an extra wrong answer is included", () => {
    const questions: GradedQuestionInput[] = [
      {
        questionId: "q1",
        correctAnswerIds: ["a1", "a2"],
        submittedAnswerIds: ["a1", "a2", "a3"],
      },
    ];
    const result = gradeTest(questions);
    expect(result.correctCount).toBe(0);
  });

  it("treats a missing submission as wrong, not a crash", () => {
    const questions: GradedQuestionInput[] = [
      { questionId: "q1", correctAnswerIds: ["a1"], submittedAnswerIds: [] },
    ];
    const result = gradeTest(questions);
    expect(result.correctCount).toBe(0);
    expect(result.wrongCount).toBe(1);
  });

  it("computes the example from the TZ: 8 correct out of 10 -> 80%", () => {
    const questions: GradedQuestionInput[] = [
      ...Array.from({ length: 8 }, (_, i) => ({
        questionId: `correct-${i}`,
        correctAnswerIds: ["a1"],
        submittedAnswerIds: ["a1"],
      })),
      ...Array.from({ length: 2 }, (_, i) => ({
        questionId: `wrong-${i}`,
        correctAnswerIds: ["a1"],
        submittedAnswerIds: ["a2"],
      })),
    ];
    const result = gradeTest(questions);
    expect(result.correctCount).toBe(8);
    expect(result.wrongCount).toBe(2);
    expect(result.totalCount).toBe(10);
    expect(result.percent).toBe(80);
  });

  it("rounds a non-integer percentage to the nearest whole number", () => {
    const questions: GradedQuestionInput[] = [
      { questionId: "q1", correctAnswerIds: ["a1"], submittedAnswerIds: ["a1"] },
      { questionId: "q2", correctAnswerIds: ["a1"], submittedAnswerIds: ["a2"] },
      { questionId: "q3", correctAnswerIds: ["a1"], submittedAnswerIds: ["a2"] },
    ];
    // 1/3 = 33.33...% -> округлення до 33
    const result = gradeTest(questions);
    expect(result.percent).toBe(33);
  });

  it("returns zero-value totals for an empty test instead of dividing by zero", () => {
    const result = gradeTest([]);
    expect(result.totalCount).toBe(0);
    expect(result.correctCount).toBe(0);
    expect(result.wrongCount).toBe(0);
    expect(result.percent).toBe(0);
    expect(Number.isNaN(result.percent)).toBe(false);
  });

  it("de-duplicates repeated ids before comparing (defensive input handling)", () => {
    const questions: GradedQuestionInput[] = [
      {
        questionId: "q1",
        correctAnswerIds: ["a1", "a1", "a2"],
        submittedAnswerIds: ["a1", "a2", "a2"],
      },
    ];
    const result = gradeTest(questions);
    expect(result.correctCount).toBe(1);
  });

  it("returns one perQuestion entry per input question, in the same order", () => {
    const questions: GradedQuestionInput[] = [
      { questionId: "q1", correctAnswerIds: ["a1"], submittedAnswerIds: ["a1"] },
      { questionId: "q2", correctAnswerIds: ["a1"], submittedAnswerIds: ["a2"] },
    ];
    const result = gradeTest(questions);
    expect(result.perQuestion).toEqual([
      { questionId: "q1", isCorrect: true },
      { questionId: "q2", isCorrect: false },
    ]);
  });
});
