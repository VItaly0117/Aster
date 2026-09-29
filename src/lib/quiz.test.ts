import { describe, expect, it } from "vitest";
import { buildGradingInput, toClientQuiz, type QuizQuestion } from "./quiz";

// Тести — специфікація для Епіка 9 "Тестування" (docs/07-task-backlog.md):
// клієнту НІКОЛИ не віддаємо is_correct; відповіді студента звіряються на сервері.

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

describe("toClientQuiz", () => {
  it("strips isCorrect from every answer and keeps everything else", () => {
    expect(toClientQuiz(questions)).toEqual([
      {
        id: "q1",
        text: "Питання 1",
        allowMultiple: false,
        answers: [
          { id: "a1", text: "Варіант 1" },
          { id: "a2", text: "Варіант 2" },
        ],
      },
      {
        id: "q2",
        text: "Питання 2",
        allowMultiple: true,
        answers: [
          { id: "b1", text: "Варіант A" },
          { id: "b2", text: "Варіант B" },
          { id: "b3", text: "Варіант C" },
        ],
      },
    ]);
  });

  it("does not leak the isCorrect key anywhere in the serialized output", () => {
    expect(JSON.stringify(toClientQuiz(questions))).not.toContain("isCorrect");
  });

  it("does not mutate the input", () => {
    toClientQuiz(questions);
    expect(questions[0].answers[0].isCorrect).toBe(true);
  });

  it("returns an empty array for an empty quiz", () => {
    expect(toClientQuiz([])).toEqual([]);
  });
});

describe("buildGradingInput", () => {
  it("maps correct and submitted answer ids per question, in question order", () => {
    expect(buildGradingInput(questions, { q1: ["a1"], q2: ["b1", "b2"] })).toEqual([
      { questionId: "q1", correctAnswerIds: ["a1"], submittedAnswerIds: ["a1"] },
      { questionId: "q2", correctAnswerIds: ["b1", "b2"], submittedAnswerIds: ["b1", "b2"] },
    ]);
  });

  it("uses an empty submission for a question the student skipped", () => {
    expect(buildGradingInput(questions, { q1: ["a2"] })).toEqual([
      { questionId: "q1", correctAnswerIds: ["a1"], submittedAnswerIds: ["a2"] },
      { questionId: "q2", correctAnswerIds: ["b1", "b2"], submittedAnswerIds: [] },
    ]);
  });

  it("drops submitted ids that do not belong to that question", () => {
    const result = buildGradingInput(questions, { q1: ["a1", "zzz"], q2: ["a1"] });
    expect(result[0].submittedAnswerIds).toEqual(["a1"]);
    expect(result[1].submittedAnswerIds).toEqual([]);
  });

  it("treats several selections on a single-choice question as no valid answer", () => {
    const result = buildGradingInput(questions, { q1: ["a1", "a2"] });
    expect(result[0].submittedAnswerIds).toEqual([]);
  });

  it("de-duplicates submitted ids, keeping first-occurrence order", () => {
    const result = buildGradingInput(questions, { q2: ["b3", "b1", "b3", "b1"] });
    expect(result[1].submittedAnswerIds).toEqual(["b3", "b1"]);
  });

  it("returns an empty correctAnswerIds list for a question with no correct answer", () => {
    const noCorrect: QuizQuestion[] = [
      {
        id: "q9",
        text: "?",
        allowMultiple: false,
        answers: [{ id: "x1", text: "x", isCorrect: false }],
      },
    ];
    expect(buildGradingInput(noCorrect, { q9: ["x1"] })).toEqual([
      { questionId: "q9", correctAnswerIds: [], submittedAnswerIds: ["x1"] },
    ]);
  });

  it("does not mutate the inputs", () => {
    const submitted = { q1: ["a1", "a1"] };
    buildGradingInput(questions, submitted);
    expect(submitted).toEqual({ q1: ["a1", "a1"] });
    expect(questions).toHaveLength(2);
  });
});
