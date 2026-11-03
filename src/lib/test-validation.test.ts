import { describe, expect, it } from "vitest";
import { evaluateSubmission } from "./test-submission";
import {
  MAX_ANSWERS,
  parseQuestionForm,
  validateAssignmentText,
  validateQuestion,
  validateTestTitle,
  canDeleteQuestion,
  canDeleteTest,
  canDeleteAssignment,
  type QuestionInput,
} from "./test-validation";

// Тести — специфікація редактора тестів і завдань в адмінці (Епік 14, частина 3).

const single: QuestionInput = {
  text: "Що робить git commit?",
  allowMultiple: false,
  answers: [
    { text: "Фіксує зміни в історії", isCorrect: true },
    { text: "Відправляє на GitHub", isCorrect: false },
  ],
};

const multiple: QuestionInput = {
  text: "Які команди змінюють робочу директорію?",
  allowMultiple: true,
  answers: [
    { text: "git checkout", isCorrect: true },
    { text: "git switch", isCorrect: true },
    { text: "git log", isCorrect: false },
  ],
};

describe("validateQuestion", () => {
  it("accepts a valid single-choice question and trims texts", () => {
    expect(validateQuestion({ ...single, text: "  Що робить git commit?  " })).toEqual({ ok: true, question: single });
  });

  it("accepts a valid multiple-choice question", () => {
    expect(validateQuestion(multiple)).toEqual({ ok: true, question: multiple });
  });

  it("requires the question text", () => {
    expect(validateQuestion({ ...single, text: "  " })).toMatchObject({ ok: false, errors: [expect.stringContaining("question text")] });
  });

  it("requires between 2 and 6 answers", () => {
    expect(validateQuestion({ ...single, answers: [single.answers[0]] })).toMatchObject({ ok: false });
    const seven = Array.from({ length: MAX_ANSWERS + 1 }, (_, i) => ({ text: `В${i}`, isCorrect: i === 0 }));
    expect(validateQuestion({ ...single, answers: seven })).toMatchObject({ ok: false });
    const six = seven.slice(0, MAX_ANSWERS);
    expect(validateQuestion({ ...single, answers: six }).ok).toBe(true);
  });

  it("ignores empty answer rows (the form always renders 6)", () => {
    const withBlanks = { ...single, answers: [...single.answers, { text: "  ", isCorrect: false }, { text: "", isCorrect: true }] };
    expect(validateQuestion(withBlanks)).toEqual({ ok: true, question: single });
  });

  it("requires distinct answer texts (case-insensitive, trimmed)", () => {
    const duplicate = { ...single, answers: [...single.answers, { text: " фіксує ЗМІНИ в історії ", isCorrect: false }] };
    expect(validateQuestion(duplicate)).toMatchObject({ ok: false, errors: [expect.stringContaining("identical")] });
  });

  it("requires exactly one correct answer for single choice", () => {
    expect(validateQuestion({ ...single, answers: single.answers.map((a) => ({ ...a, isCorrect: false })) })).toMatchObject({
      ok: false,
      errors: [expect.stringContaining("exactly one")],
    });
    expect(validateQuestion({ ...single, answers: single.answers.map((a) => ({ ...a, isCorrect: true })) })).toMatchObject({
      ok: false,
    });
  });

  it("requires at least two correct and one wrong answer for multiple choice", () => {
    const oneCorrect = { ...multiple, answers: multiple.answers.map((a, i) => ({ ...a, isCorrect: i === 0 })) };
    expect(validateQuestion(oneCorrect)).toMatchObject({ ok: false, errors: [expect.stringContaining("at least two")] });
    const allCorrect = { ...multiple, answers: multiple.answers.map((a) => ({ ...a, isCorrect: true })) };
    expect(validateQuestion(allCorrect)).toMatchObject({ ok: false, errors: [expect.stringContaining("incorrect")] });
  });

  it("reports several problems at once", () => {
    const result = validateQuestion({ text: "", allowMultiple: false, answers: [{ text: "a", isCorrect: false }] });
    expect(!result.ok && result.errors.length).toBeGreaterThanOrEqual(3);
  });
});

describe("parseQuestionForm", () => {
  it("reads a single-choice form where the correct answer is a radio index", () => {
    expect(
      parseQuestionForm([
        ["text", "Питання?"],
        ["type", "single"],
        ["answer.0", "Так"],
        ["answer.1", "Ні"],
        ["answer.2", ""],
        ["correct", "1"],
      ]),
    ).toEqual({
      text: "Питання?",
      allowMultiple: false,
      answers: [
        { text: "Так", isCorrect: false },
        { text: "Ні", isCorrect: true },
        { text: "", isCorrect: false },
      ],
    });
  });

  it("reads a multiple-choice form where correct answers are checkboxes", () => {
    const parsed = parseQuestionForm([
      ["text", "Q"],
      ["type", "multiple"],
      ["answer.0", "A"],
      ["answer.1", "B"],
      ["answer.2", "C"],
      ["correct", "0"],
      ["correct", "2"],
    ]);
    expect(parsed.allowMultiple).toBe(true);
    expect(parsed.answers.map((a) => a.isCorrect)).toEqual([true, false, true]);
  });

  it("ignores answer rows beyond the maximum and forged indexes", () => {
    const parsed = parseQuestionForm([
      ["text", "Q"],
      ["type", "single"],
      ["answer.0", "A"],
      ["answer.99", "X"],
      ["answer.-1", "Y"],
      ["correct", "7"],
    ]);
    expect(parsed.answers).toEqual([{ text: "A", isCorrect: false }]);
  });
});

describe("saved questions grade correctly (format agreed with grading.ts)", () => {
  it("a fully correct submission scores 100% and a wrong one 0%", () => {
    const [q1, q2] = [single, multiple].map((question, qi) => ({
      id: `q${qi}`,
      text: question.text,
      allowMultiple: question.allowMultiple,
      answers: question.answers.map((answer, ai) => ({ id: `q${qi}a${ai}`, ...answer })),
    }));
    const correct = {
      q0: q1.answers.filter((a) => a.isCorrect).map((a) => a.id),
      q1: q2.answers.filter((a) => a.isCorrect).map((a) => a.id),
    };
    expect(evaluateSubmission([q1, q2], correct).grade.percent).toBe(100);
    expect(evaluateSubmission([q1, q2], { q0: ["q0a1"], q1: ["q1a0"] }).grade.percent).toBe(0);
  });
});

describe("validateTestTitle", () => {
  it("accepts and normalizes a title", () => {
    expect(validateTestTitle("  Тест  модуля 1 ")).toEqual({ ok: true, title: "Тест модуля 1" });
  });

  it("rejects an empty title", () => {
    expect(validateTestTitle("")).toMatchObject({ ok: false });
  });
});

describe("canDeleteQuestion / canDeleteTest", () => {
  it("keeps at least one question in a test", () => {
    expect(canDeleteQuestion(1)).toMatchObject({ ok: false, message: expect.stringContaining("at least one question") });
    expect(canDeleteQuestion(2)).toEqual({ ok: true });
  });

  it("refuses to delete a test that students have taken", () => {
    expect(canDeleteTest(3)).toMatchObject({ ok: false, message: expect.stringContaining("3") });
    expect(canDeleteTest(0)).toEqual({ ok: true });
  });
});

describe("validateAssignmentText", () => {
  it("accepts a task and trims it", () => {
    expect(validateAssignmentText("  Напишіть скрипт, що рахує рядки у файлі.  ")).toEqual({
      ok: true,
      taskText: "Напишіть скрипт, що рахує рядки у файлі.",
    });
  });

  it("rejects a too short or too long task", () => {
    expect(validateAssignmentText("abc")).toMatchObject({ ok: false });
    expect(validateAssignmentText("я".repeat(5001))).toMatchObject({ ok: false });
  });
});

describe("canDeleteAssignment", () => {
  it("refuses to delete an assignment with student answers", () => {
    expect(canDeleteAssignment(2)).toMatchObject({ ok: false, message: expect.stringContaining("2") });
  });

  it("allows deleting an assignment nobody answered", () => {
    expect(canDeleteAssignment(0)).toEqual({ ok: true });
  });
});
