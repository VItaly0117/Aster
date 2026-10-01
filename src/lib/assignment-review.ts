// Перевірка практичних завдань адміністратором (ТЗ, розділ 14). Чисті правила й параметри
// списку; доступ до БД — у src/lib/assignment-review-data.ts.

export type SubmissionStatus = "SUBMITTED" | "REVIEWED";

type SearchParamValue = string | string[] | undefined;

export const SUBMISSION_STATUS_LABELS: Record<SubmissionStatus, string> = {
  SUBMITTED: "Надіслано",
  REVIEWED: "Перевірено",
};

export type SubmissionTransitionResult = { ok: true; changed: boolean } | { ok: false; message: string };

/**
 * Єдиний дозволений перехід — SUBMITTED → REVIEWED. Повтор (подвійний клік, два адміни) —
 * не помилка, а «змін немає». Назад не повертаємо: студент бачив «Перевірено».
 */
export function checkSubmissionTransition(
  current: SubmissionStatus | null,
  target: SubmissionStatus,
): SubmissionTransitionResult {
  if (current === null) {
    return { ok: false, message: "Відповідь не знайдено." };
  }
  if (current === target) {
    return { ok: true, changed: false };
  }
  if (current === "SUBMITTED" && target === "REVIEWED") {
    return { ok: true, changed: true };
  }
  return { ok: false, message: "Перевірену відповідь не можна повернути в статус «Надіслано»." };
}

export interface SubmissionFilters {
  courseId?: string;
  status?: SubmissionStatus;
}

const LIST_PATH = "/admin/assignments";

function firstValue(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Parse /admin/assignments GET params; unknown values are ignored rather than rejected. */
export function parseSubmissionListParams(params: Record<string, SearchParamValue>): {
  filters: SubmissionFilters;
  page: number;
} {
  const filters: SubmissionFilters = {};
  const courseId = firstValue(params.course)?.trim();
  if (courseId) {
    filters.courseId = courseId;
  }
  const status = firstValue(params.status);
  if (status === "SUBMITTED" || status === "REVIEWED") {
    filters.status = status;
  }
  const rawPage = Number(firstValue(params.page));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  return { filters, page };
}

export function toSubmissionWhereInput(filters: SubmissionFilters): {
  status?: SubmissionStatus;
  assignment?: { lesson: { module: { courseId: string } } };
} {
  return {
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.courseId ? { assignment: { lesson: { module: { courseId: filters.courseId } } } } : {}),
  };
}

/** Link to /admin/assignments that keeps the active filters (pagination, «назад до списку»). */
export function buildSubmissionListHref(filters: SubmissionFilters, page: number): string {
  const query = new URLSearchParams();
  if (filters.courseId) {
    query.set("course", filters.courseId);
  }
  if (filters.status) {
    query.set("status", filters.status);
  }
  if (page > 1) {
    query.set("page", String(page));
  }
  const queryString = query.toString();
  return queryString ? `${LIST_PATH}?${queryString}` : LIST_PATH;
}
