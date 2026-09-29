import type { GradedQuestionInput } from "./grading";

const MAX_SINGLE_CHOICE_ANSWERS = 1;

export interface QuizAnswer {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: string;
  text: string;
  allowMultiple: boolean;
  answers: QuizAnswer[];
}

export interface ClientQuizAnswer {
  id: string;
  text: string;
}

export interface ClientQuizQuestion {
  id: string;
  text: string;
  allowMultiple: boolean;
  answers: ClientQuizAnswer[];
}

/** Strips sensitive fields from a quiz to safely send it to the browser. */
export function toClientQuiz(questions: QuizQuestion[]): ClientQuizQuestion[] {
  return questions.map(mapToClientQuestion);
}

function mapToClientQuestion(question: QuizQuestion): ClientQuizQuestion {
  // Building field-by-field ensures the 'isCorrect' key is completely omitted.
  return {
    id: question.id,
    text: question.text,
    allowMultiple: question.allowMultiple,
    answers: question.answers.map(mapToClientAnswer),
  };
}

function mapToClientAnswer(answer: QuizAnswer): ClientQuizAnswer {
  return {
    id: answer.id,
    text: answer.text,
  };
}

/** Validates untrusted submissions and pairs them with correct answers for grading. */
export function buildGradingInput(
  questions: QuizQuestion[],
  submitted: Record<string, string[]>
): GradedQuestionInput[] {
  return questions.map((question) => buildSingleGradingInput(question, submitted[question.id]));
}

function buildSingleGradingInput(
  question: QuizQuestion,
  submittedIds: string[] | undefined
): GradedQuestionInput {
  const correctAnswerIds = question.answers
    .filter((answer) => answer.isCorrect)
    .map((answer) => answer.id);

  return {
    questionId: question.id,
    correctAnswerIds,
    submittedAnswerIds: sanitizeSubmittedIds(question, submittedIds ?? []),
  };
}

function sanitizeSubmittedIds(question: QuizQuestion, rawIds: string[]): string[] {
  const allowedIds = new Set(question.answers.map((answer) => answer.id));
  const deduplicatedIds: string[] = [];
  const seenIds = new Set<string>();

  for (const id of rawIds) {
    // Drop foreign IDs to protect against tampered payload injection.
    if (allowedIds.has(id) && !seenIds.has(id)) {
      seenIds.add(id);
      deduplicatedIds.push(id);
    }
  }

  // Rejecting multiple selections on single-choice prevents partial credit exploits.
  if (!question.allowMultiple && deduplicatedIds.length > MAX_SINGLE_CHOICE_ANSWERS) {
    return [];
  }

  return deduplicatedIds;
}
