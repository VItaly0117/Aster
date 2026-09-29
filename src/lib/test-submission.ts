import type { QuizQuestion } from "./quiz";
import { buildGradingInput } from "./quiz";
import type { GradeResult } from "./grading";
import { gradeTest } from "./grading";

const MAX_QUESTIONS = 200;
const MAX_ANSWERS_PER_QUESTION = 50;
const MAX_ANSWER_LENGTH = 100;
const PROTO_KEY = "__proto__";

export interface TestEvaluation {
  grade: GradeResult;
  resultLabel: string;
}

/** Evaluates a submitted test and formats the grade result. */
export function evaluateSubmission(
  questions: QuizQuestion[],
  submitted: Record<string, string[]>,
): TestEvaluation {
  const inputs = buildGradingInput(questions, submitted);
  const grade = gradeTest(inputs);
  
  return {
    grade,
    resultLabel: `${grade.correctCount}/${grade.totalCount} — ${grade.percent}%`,
  };
}

/** Safely parses and validates an untrusted JSON submission body. */
export function parseSubmissionBody(body: unknown): Record<string, string[]> | null {
  if (!isPlainObject(body) || !isPlainObject(body.answers)) {
    return null;
  }

  const entries = Object.entries(body.answers);
  if (entries.length > MAX_QUESTIONS) {
    return null;
  }

  const result: Record<string, string[]> = {};

  for (const [key, value] of entries) {
    if (key === PROTO_KEY) {
      return null;
    }

    const parsedAnswers = parseAnswerArray(value);
    if (parsedAnswers === null) {
      return null;
    }

    result[key] = parsedAnswers;
  }

  return result;
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

function parseAnswerArray(val: unknown): string[] | null {
  if (!Array.isArray(val) || val.length > MAX_ANSWERS_PER_QUESTION) {
    return null;
  }
  
  const parsed: string[] = [];
  for (const item of val) {
    if (typeof item !== "string" || item.length > MAX_ANSWER_LENGTH) {
      return null;
    }
    parsed.push(item);
  }
  
  return parsed;
}
