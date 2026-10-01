"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  addMaterial,
  createLesson,
  createModule,
  deleteLesson,
  deleteMaterial,
  deleteModule,
  moveLesson,
  moveModule,
  renameModule,
  updateLesson,
} from "@/lib/admin-content-data";
import { formString, formValues, SERVER_ERROR_STATE, type AdminFormState } from "@/lib/admin-form-state";
import { requireAdmin } from "@/lib/auth-guards";
import { isMoveDirection } from "@/lib/content-order";
import { validateLessonForm, validateMaterialForm, validateModuleTitle } from "@/lib/lesson-validation";

// Server Actions структури курсу (Епік 14, частина 2). Кожна дія: requireAdmin() → валідація
// → шар даних, який шукає модуль/урок/матеріал лише всередині courseId (захист від IDOR).

const BAD_REQUEST: AdminFormState = { status: "error", message: "Некоректний запит." };

function contentPath(courseId: string) {
  return `/admin/courses/${courseId}/content`;
}

function revalidateCourse(courseId: string) {
  revalidatePath("/admin", "layout");
  // Публічна сторінка курсу та сторінки уроків показують структуру курсу.
  revalidatePath(`/courses/${courseId}`, "layout");
}

async function run(courseId: string, work: () => Promise<{ ok: true } | { ok: false; message: string }>, success: string) {
  try {
    const result = await work();
    if (!result.ok) {
      return { status: "error", message: result.message } satisfies AdminFormState;
    }
  } catch (error) {
    console.error("[admin/content]", error);
    return SERVER_ERROR_STATE;
  }
  revalidateCourse(courseId);
  return { status: "success", message: success } satisfies AdminFormState;
}

// --- Модулі ---

export async function addModuleAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const title = validateModuleTitle(formString(formData, "title"));
  if (!courseId) {
    return BAD_REQUEST;
  }
  if (!title.ok) {
    return { status: "error", message: title.message, values: { title: formString(formData, "title") } };
  }
  return run(courseId, () => createModule(courseId, title.title), `Модуль «${title.title}» додано.`);
}

export async function renameModuleAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const moduleId = formString(formData, "moduleId");
  const title = validateModuleTitle(formString(formData, "title"));
  if (!courseId || !moduleId) {
    return BAD_REQUEST;
  }
  if (!title.ok) {
    return { status: "error", message: title.message, values: { title: formString(formData, "title") } };
  }
  return run(courseId, () => renameModule(courseId, moduleId, title.title), "Назву модуля збережено.");
}

export async function moveModuleAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const moduleId = formString(formData, "moduleId");
  const direction = formString(formData, "direction");
  if (!courseId || !moduleId || !isMoveDirection(direction)) {
    return BAD_REQUEST;
  }
  return run(courseId, () => moveModule(courseId, moduleId, direction), "Порядок змінено.");
}

export async function deleteModuleAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const moduleId = formString(formData, "moduleId");
  if (!courseId || !moduleId) {
    return BAD_REQUEST;
  }
  const state = await run(courseId, () => deleteModule(courseId, moduleId), "Модуль видалено.");
  if (state.status === "success") {
    redirect(`${contentPath(courseId)}?deleted=module`);
  }
  return state;
}

// --- Уроки ---

export async function saveLessonAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const moduleId = formString(formData, "moduleId");
  const lessonId = formString(formData, "lessonId");
  if (!courseId || (!moduleId && !lessonId)) {
    return BAD_REQUEST;
  }
  const values = formValues(formData, ["title", "contentType", "content"]);
  const validation = validateLessonForm(values);
  if (!validation.success) {
    return { status: "error", message: "Перевірте поля форми.", fieldErrors: validation.fieldErrors, values };
  }

  let savedId: string;
  try {
    const result = lessonId
      ? await updateLesson(courseId, lessonId, validation.data)
      : await createLesson(courseId, moduleId, validation.data);
    if (!result.ok) {
      return { status: "error", message: result.message, values };
    }
    savedId = result.lessonId;
  } catch (error) {
    console.error("[admin/content] saveLesson:", error);
    return { ...SERVER_ERROR_STATE, values };
  }
  revalidateCourse(courseId);
  if (!lessonId) {
    redirect(`${contentPath(courseId)}/lessons/${savedId}?created=1`);
  }
  return { status: "success", message: "Урок збережено." };
}

export async function moveLessonAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const lessonId = formString(formData, "lessonId");
  const direction = formString(formData, "direction");
  if (!courseId || !lessonId || !isMoveDirection(direction)) {
    return BAD_REQUEST;
  }
  return run(courseId, () => moveLesson(courseId, lessonId, direction), "Порядок змінено.");
}

export async function deleteLessonAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const lessonId = formString(formData, "lessonId");
  if (!courseId || !lessonId) {
    return BAD_REQUEST;
  }
  const state = await run(courseId, () => deleteLesson(courseId, lessonId), "Урок видалено.");
  if (state.status === "success") {
    redirect(`${contentPath(courseId)}?deleted=lesson`);
  }
  return state;
}

// --- Матеріали ---

export async function addMaterialAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const lessonId = formString(formData, "lessonId");
  if (!courseId || !lessonId) {
    return BAD_REQUEST;
  }
  const values = formValues(formData, ["title", "fileUrl", "fileType"]);
  const validation = validateMaterialForm(values);
  if (!validation.success) {
    return { status: "error", message: "Перевірте поля матеріалу.", fieldErrors: validation.fieldErrors, values };
  }
  return run(courseId, () => addMaterial(courseId, lessonId, validation.data), "Матеріал додано.");
}

export async function deleteMaterialAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const lessonId = formString(formData, "lessonId");
  const materialId = formString(formData, "materialId");
  if (!courseId || !lessonId || !materialId) {
    return BAD_REQUEST;
  }
  return run(courseId, () => deleteMaterial(courseId, lessonId, materialId), "Матеріал видалено.");
}
