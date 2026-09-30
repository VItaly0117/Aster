"use server";

import { revalidatePath } from "next/cache";
import { deleteInstructor, saveInstructor } from "@/lib/admin-courses-data";
import { formString, SERVER_ERROR_STATE, type AdminFormState } from "@/lib/admin-form-state";
import { requireAdmin } from "@/lib/auth-guards";
import { validateInstructorForm } from "@/lib/instructor-validation";

// Server Actions довідника викладачів (Епік 14). requireAdmin() — у кожній дії.

export async function saveInstructorAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const instructorId = formString(formData, "instructorId") || null;
  const validation = validateInstructorForm({
    fullName: formString(formData, "fullName"),
    bio: formString(formData, "bio"),
    photoUrl: formString(formData, "photoUrl"),
  });
  if (!validation.success) {
    return { status: "error", message: "Перевірте поля форми.", fieldErrors: validation.fieldErrors };
  }
  try {
    const result = await saveInstructor(instructorId, validation.data);
    if (!result.ok) {
      return { status: "error", message: result.message };
    }
  } catch (error) {
    console.error("[admin/instructors] saveInstructor:", error);
    return SERVER_ERROR_STATE;
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
  return { status: "success", message: instructorId ? "Дані викладача збережено." : "Викладача додано." };
}

export async function deleteInstructorAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const instructorId = formString(formData, "instructorId");
  if (!instructorId) {
    return { status: "error", message: "Некоректний запит." };
  }
  try {
    const result = await deleteInstructor(instructorId);
    if (!result.ok) {
      return { status: "error", message: result.message };
    }
  } catch (error) {
    console.error("[admin/instructors] deleteInstructor:", error);
    return SERVER_ERROR_STATE;
  }
  revalidatePath("/admin", "layout");
  return { status: "success", message: "Викладача видалено." };
}
