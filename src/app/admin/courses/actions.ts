"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createCourse,
  deleteCourseIfAllowed,
  setCoursePublished,
  updateCourse,
} from "@/lib/admin-courses-data";
import { formString, formValues, SERVER_ERROR_STATE, type AdminFormState } from "@/lib/admin-form-state";
import { requireAdmin } from "@/lib/auth-guards";
import { validateCourseForm } from "@/lib/course-validation";

// Server Actions курсів (Епік 14). Кожна дія сама викликає requireAdmin(): layout не захищає
// прямий POST на Server Action. courseId з форми — лише ідентифікатор; існування курсу
// перевіряє шар даних у транзакції.

const COURSE_FIELDS = [
  "title",
  "shortDescription",
  "fullDescription",
  "categoryId",
  "instructorId",
  "level",
  "durationHours",
  "price",
  "discountPrice",
  "learningOutcomes",
  "imageUrl",
] as const;

function revalidateCoursePages(courseId?: string) {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
  if (courseId) {
    revalidatePath(`/courses/${courseId}`);
  }
}

export async function saveCourse(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId") || null;
  const values = formValues(formData, COURSE_FIELDS);
  const validation = validateCourseForm(values);
  if (!validation.success) {
    return { status: "error", message: "Перевірте поля форми.", fieldErrors: validation.fieldErrors, values };
  }

  let savedId: string;
  try {
    const result = courseId ? await updateCourse(courseId, validation.data) : await createCourse(validation.data);
    if (!result.ok) {
      return { status: "error", message: result.message ?? "Перевірте поля форми.", fieldErrors: result.fieldErrors, values };
    }
    savedId = result.courseId;
  } catch (error) {
    console.error("[admin/courses] saveCourse:", error);
    return { ...SERVER_ERROR_STATE, values };
  }

  revalidateCoursePages(savedId);
  if (!courseId) {
    // redirect() кидає виняток — тому поза try/catch.
    redirect(`/admin/courses/${savedId}/edit?created=1`);
  }
  return { status: "success", message: "Зміни збережено." };
}

export async function toggleCoursePublished(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  const publish = formString(formData, "publish") === "1";
  if (!courseId) {
    return { status: "error", message: "Некоректний запит." };
  }
  try {
    const result = await setCoursePublished(courseId, publish);
    if (!result.ok) {
      return { status: "error", message: result.message };
    }
  } catch (error) {
    console.error("[admin/courses] toggleCoursePublished:", error);
    return SERVER_ERROR_STATE;
  }
  revalidateCoursePages(courseId);
  return { status: "success", message: publish ? "Курс опубліковано." : "Курс знято з публікації." };
}

export async function deleteCourse(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = formString(formData, "courseId");
  if (!courseId) {
    return { status: "error", message: "Некоректний запит." };
  }
  try {
    const result = await deleteCourseIfAllowed(courseId);
    if (!result.ok) {
      return { status: "error", message: result.message };
    }
  } catch (error) {
    console.error("[admin/courses] deleteCourse:", error);
    return SERVER_ERROR_STATE;
  }
  revalidateCoursePages(courseId);
  redirect("/admin/courses?deleted=1");
}
