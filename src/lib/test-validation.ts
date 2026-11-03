// Редактор тестів модулів і практичних завдань в адмінці (Епік 14, частина 3).
//
// Формат узгоджено з оцінюванням (src/lib/quiz.ts → grading.ts): питання зберігається як
// { text, allowMultiple, answers: { text, isCorrect }[] }. Для single-choice quiz.ts
// відкидає відповідь студента з кількома варіантами, тож тут вимагаємо рівно один
// правильний варіант; для multiple — щонайменше два правильні й один неправильний, інакше
// питання не відрізнялося б від single або від «позначте все».

export const MIN_ANSWERS = 2;
export const MAX_ANSWERS = 6;
const QUESTION_MAX = 1000;
const ANSWER_MAX = 300;
const TITLE_MAX = 200;
const ASSIGNMENT_MIN = 5;
const ASSIGNMENT_MAX = 5000;

export interface AnswerInput {
  text: string;
  isCorrect: boolean;
}

export interface QuestionInput {
  text: string;
  allowMultiple: boolean;
  answers: AnswerInput[];
}

export type QuestionValidation = { ok: true; question: QuestionInput } | { ok: false; errors: string[] };

export function validateQuestion(input: QuestionInput): QuestionValidation {
  const errors: string[] = [];
  const text = input.text.trim();
  // Форма завжди показує 6 рядків — порожні рядки просто не заповнені.
  const answers = input.answers
    .map((answer) => ({ text: answer.text.trim(), isCorrect: answer.isCorrect }))
    .filter((answer) => answer.text !== "");

  if (text === "") {
    errors.push("Enter the question text.");
  } else if (text.length > QUESTION_MAX) {
    errors.push(`The question text can be up to ${QUESTION_MAX} characters.`);
  }

  if (answers.length < MIN_ANSWERS || answers.length > MAX_ANSWERS) {
    errors.push(`A question needs ${MIN_ANSWERS} to ${MAX_ANSWERS} answer options (currently ${answers.length}).`);
  }
  if (answers.some((answer) => answer.text.length > ANSWER_MAX)) {
    errors.push(`Each option can be up to ${ANSWER_MAX} characters.`);
  }
  const keys = answers.map((answer) => answer.text.toLowerCase());
  if (new Set(keys).size !== keys.length) {
    errors.push("Some answer options are identical. Each option must be different.");
  }

  const correctCount = answers.filter((answer) => answer.isCorrect).length;
  if (!input.allowMultiple) {
    if (correctCount !== 1) {
      errors.push("A single-answer question must have exactly one correct answer.");
    }
  } else {
    if (correctCount < 2) {
      errors.push("A multiple-answer question must have at least two correct answers.");
    }
    if (correctCount === answers.length && answers.length > 0) {
      errors.push("A multiple-answer question must have at least one incorrect answer.");
    }
  }

  return errors.length > 0 ? { ok: false, errors } : { ok: true, question: { text, allowMultiple: input.allowMultiple, answers } };
}

/**
 * FormData entries -> QuestionInput. Поля: text, type=single|multiple, answer.<0..5>,
 * correct=<індекс> (radio для single, кілька checkbox для multiple). Індекси поза 0..5 та
 * «правильні» індекси без тексту відкидаються.
 */
export function parseQuestionForm(entries: Iterable<[string, unknown]>): QuestionInput {
  let text = "";
  let allowMultiple = false;
  const answerTexts = new Map<number, string>();
  const correct = new Set<number>();

  for (const [key, rawValue] of entries) {
    const value = typeof rawValue === "string" ? rawValue : "";
    if (key === "text") {
      text = value;
    } else if (key === "type") {
      allowMultiple = value === "multiple";
    } else if (key === "correct") {
      correct.add(Number(value));
    } else {
      const match = /^answer\.(\d)$/.exec(key);
      const index = match ? Number(match[1]) : -1;
      if (index >= 0 && index < MAX_ANSWERS) {
        answerTexts.set(index, value);
      }
    }
  }

  const answers = [...answerTexts.entries()]
    .sort(([a], [b]) => a - b)
    .map(([index, answerText]) => ({ text: answerText, isCorrect: correct.has(index) }));
  return { text, allowMultiple, answers };
}

export function validateTestTitle(value: unknown): { ok: true; title: string } | { ok: false; message: string } {
  const title = typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  if (title === "") {
    return { ok: false, message: "Enter a test title." };
  }
  if (title.length > TITLE_MAX) {
    return { ok: false, message: `The test title can be up to ${TITLE_MAX} characters.` };
  }
  return { ok: true, title };
}

/** A saved test must keep at least one question. */
export function canDeleteQuestion(questionCount: number): { ok: true } | { ok: false; message: string } {
  return questionCount <= 1
    ? { ok: false, message: "A test must keep at least one question. To remove the test entirely, delete the test." }
    : { ok: true };
}

/** Спроби (TestAttempt) видаляються каскадом разом із тестом — тест зі спробами не видаляємо. */
export function canDeleteTest(attemptCount: number): { ok: true } | { ok: false; message: string } {
  return attemptCount > 0
    ? {
        ok: false,
        message: `This test has already been taken (attempts: ${attemptCount}). Deleting it would erase student results. Edit the questions instead of deleting.`,
      }
    : { ok: true };
}

export function validateAssignmentText(value: unknown): { ok: true; taskText: string } | { ok: false; message: string } {
  const taskText = typeof value === "string" ? value.trim() : "";
  if (taskText.length < ASSIGNMENT_MIN) {
    return { ok: false, message: `Describe the assignment (at least ${ASSIGNMENT_MIN} characters).` };
  }
  if (taskText.length > ASSIGNMENT_MAX) {
    return { ok: false, message: `The assignment text can be up to ${ASSIGNMENT_MAX} characters.` };
  }
  return { ok: true, taskText };
}

/** Відповіді студентів (AssignmentSubmission) видаляються каскадом — завдання з відповідями не видаляємо. */
export function canDeleteAssignment(submissionCount: number): { ok: true } | { ok: false; message: string } {
  return submissionCount > 0
    ? {
        ok: false,
        message: `Students have already answered this assignment (answers: ${submissionCount}). Deleting it would erase their answers. Edit the assignment text instead.`,
      }
    : { ok: true };
}
