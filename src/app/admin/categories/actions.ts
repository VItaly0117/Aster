"use server";

import { revalidatePath } from "next/cache";
import { deleteCategory, saveCategory } from "@/lib/admin-courses-data";
import { formString, SERVER_ERROR_STATE, type AdminFormState } from "@/lib/admin-form-state";
import { requireAdmin } from "@/lib/auth-guards";
import { validateCategoryName } from "@/lib/category-admin";

// Server Actions довідника категорій (Епік 3, адмінська частина). requireAdmin() — у кожній дії.

export async function saveCategoryAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const categoryId = formString(formData, "categoryId") || null;
  const values = { name: formString(formData, "name") };
  const validation = validateCategoryName(values.name);
  if (!validation.ok) {
    return { status: "error", message: validation.message, fieldErrors: { name: validation.message }, values };
  }
  try {
    const result = await saveCategory(categoryId, validation.name);
    if (!result.ok) {
      return { status: "error", message: result.message, values };
    }
  } catch (error) {
    console.error("[admin/categories] saveCategory:", error);
    return SERVER_ERROR_STATE;
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
  return { status: "success", message: categoryId ? "Категорію перейменовано." : `Категорію «${validation.name}» створено.` };
}

export async function deleteCategoryAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const categoryId = formString(formData, "categoryId");
  if (!categoryId) {
    return { status: "error", message: "Некоректний запит." };
  }
  try {
    const result = await deleteCategory(categoryId);
    if (!result.ok) {
      return { status: "error", message: result.message };
    }
  } catch (error) {
    console.error("[admin/categories] deleteCategory:", error);
    return SERVER_ERROR_STATE;
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
  return { status: "success", message: "Категорію видалено." };
}
