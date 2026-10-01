"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  addAssignment,
  createTestWithQuestion,
  deleteAssignment,
  deleteQuestion,
  deleteTest,
  renameTest,
  saveQuestion,
  updateAssignment,
} from "@/lib/admin-tests-data";
import { formString, SERVER_ERROR_STATE, type AdminFormState } from "@/lib/admin-form-state";
import { requireAdmin } from "@/lib/auth-guards";
import type { RuleResult } from "@/lib/course-rules";
import { parseQuestionForm, validateAssignmentText, validateQuestion, validateTestTitle, type QuestionInput } from "@/lib/test-validation";

// Server Actions редактора тестів і практичних завдань (Епік 14, частина 3). Кожна дія
// сама викликає requireAdmin(); id шукаються лише всередині courseId (шар даних).

const BAD_REQUEST: AdminFormState = { status: "error", message: "Некоректний запит." };

function revalidateCourse(courseId: string) {
  revalidatePath("/admin", "layout");
  revalidatePath(`/courses/${courseId}`, "layout");
}

async function run(courseId: string, work: () => Promise<RuleResult>, success: string, values?: Record<string, string>): Promise<AdminFormState> {
  try {
    const result = await work();
    if (!result.ok) {
      return { status: "error", message: result.message, values };
    }
  } catch (error) {
    console.error("[admin/tests]", error);
    return { ...SERVER_ERROR_STATE, values };
  }
  revalidateCourse(courseId);
  return { status: "success", message: success };
}

/** Надіслане питання -> values для повторного показу форми після помилки. */
function questionValues(question: QuestionInput): Record<string, string> {
  const values: Record<string, string> = {
    text: question.text,
    type: question.allowMultiple ? "multiple" : "single",
    correct: question.answers.flatMap((answer, index) => (answer.isCorrect ? [String(index)] : [])).join(","),
  };
  question.answers.forEach((answer, index) => {
    values[`answer.${index}`] = answer.text;
  });
  return values;
}

function readQuestion(formData: FormData) {
  const input = parseQuestionForm(formData.entries());
  const validation = validateQuestion(input);
  return { input, validation };
}

export async function createTestAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const moduleId = formString(formData, "moduleId");
  if (!courseId || !moduleId) {
    return BAD_REQUEST;
  }
  const title = validateTestTitle(formString(formData, "title"));
  const { input, validation } = readQuestion(formData);
  const values = { ...questionValues(input), title: formString(formData, "title") };
  const errors = [...(title.ok ? [] : [title.message]), ...(validation.ok ? [] : validation.errors)];
  if (!title.ok || !validation.ok) {
    return { status: "error", message: errors.join(" "), values };
  }
  return run(courseId, () => createTestWithQuestion(courseId, moduleId, title.title, validation.question), "Тест створено.", values);
}

export async function renameTestAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const testId = formString(formData, "testId");
  const title = validateTestTitle(formString(formData, "title"));
  if (!courseId || !testId) {
    return BAD_REQUEST;
  }
  if (!title.ok) {
    return { status: "error", message: title.message, values: { title: formString(formData, "title") } };
  }
  return run(courseId, () => renameTest(courseId, testId, title.title), "Назву тесту збережено.");
}

export async function saveQuestionAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const testId = formString(formData, "testId");
  const questionId = formString(formData, "questionId") || null;
  if (!courseId || !testId) {
    return BAD_REQUEST;
  }
  const { input, validation } = readQuestion(formData);
  const values = questionValues(input);
  if (!validation.ok) {
    return { status: "error", message: validation.errors.join(" "), values };
  }
  return run(
    courseId,
    () => saveQuestion(courseId, testId, questionId, validation.question),
    questionId ? "Питання збережено." : "Питання додано.",
    values,
  );
}

export async function deleteQuestionAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const testId = formString(formData, "testId");
  const questionId = formString(formData, "questionId");
  if (!courseId || !testId || !questionId) {
    return BAD_REQUEST;
  }
  return run(courseId, () => deleteQuestion(courseId, testId, questionId), "Питання видалено.");
}

export async function deleteTestAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const testId = formString(formData, "testId");
  if (!courseId || !testId) {
    return BAD_REQUEST;
  }
  const state = await run(courseId, () => deleteTest(courseId, testId), "Тест видалено.");
  if (state.status === "success") {
    redirect(`/admin/courses/${courseId}/content?deleted=test`);
  }
  return state;
}

// --- Практичні завдання ---

export async function saveAssignmentAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const lessonId = formString(formData, "lessonId");
  const assignmentId = formString(formData, "assignmentId") || null;
  if (!courseId || (!lessonId && !assignmentId)) {
    return BAD_REQUEST;
  }
  const values = { taskText: formString(formData, "taskText") };
  const task = validateAssignmentText(values.taskText);
  if (!task.ok) {
    return { status: "error", message: task.message, fieldErrors: { taskText: task.message }, values };
  }
  return run(
    courseId,
    () => (assignmentId ? updateAssignment(courseId, assignmentId, task.taskText) : addAssignment(courseId, lessonId, task.taskText)),
    assignmentId ? "Завдання збережено." : "Завдання додано.",
    values,
  );
}

export async function deleteAssignmentAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const assignmentId = formString(formData, "assignmentId");
  if (!courseId || !assignmentId) {
    return BAD_REQUEST;
  }
  return run(courseId, () => deleteAssignment(courseId, assignmentId), "Завдання видалено.");
}
