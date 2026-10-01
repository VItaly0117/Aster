"use server";

import { revalidatePath } from "next/cache";
import type { AdminFormState } from "@/lib/admin-form-state";
import { markSubmissionReviewed } from "@/lib/assignment-review-data";
import { requireAdmin } from "@/lib/auth-guards";

// layout НЕ захищає Server Actions — їх можна викликати прямим POST, тому requireAdmin() тут.
export async function markReviewedAction(_previous: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const submissionId = formData.get("submissionId");
  if (typeof submissionId !== "string" || submissionId === "") {
    return { status: "error", message: "Некоректний запит." };
  }
  try {
    const result = await markSubmissionReviewed(submissionId);
    if (!result.ok) {
      return { status: "error", message: result.message };
    }
    revalidatePath("/admin/assignments", "layout");
    return { status: "success", message: result.changed ? "Відповідь позначено перевіреною." : "Відповідь уже перевірена." };
  } catch (error) {
    console.error("[admin/assignments] markReviewedAction:", error);
    return { status: "error", message: "Не вдалося зберегти зміни. Спробуйте пізніше." };
  }
}
