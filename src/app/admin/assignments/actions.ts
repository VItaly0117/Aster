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
    return { status: "error", message: "Invalid request." };
  }
  try {
    const result = await markSubmissionReviewed(submissionId);
    if (!result.ok) {
      return { status: "error", message: result.message };
    }
    revalidatePath("/admin/assignments", "layout");
    return { status: "success", message: result.changed ? "Answer marked as reviewed." : "This answer has already been reviewed." };
  } catch (error) {
    console.error("[admin/assignments] markReviewedAction:", error);
    return { status: "error", message: "We could not save your changes. Please try again later." };
  }
}
