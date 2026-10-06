"use client";

import { useActionState } from "react";
import { INITIAL_ADMIN_FORM_STATE } from "@/lib/admin-form-state";
import { markReviewedAction } from "./actions";

// Компонент лишається змонтованим і після перевірки (reviewed=true), щоб повідомлення
// про успіх не зникло разом із кнопкою після revalidatePath.
export function MarkReviewedButton({ submissionId, reviewed }: { submissionId: string; reviewed: boolean }) {
  const [state, formAction, isPending] = useActionState(markReviewedAction, INITIAL_ADMIN_FORM_STATE);
  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="submissionId" value={submissionId} />
      {!reviewed && (
        <button
          type="submit"
          disabled={isPending}
          className="rounded-control bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {isPending ? "Збереження..." : "Позначити перевіреним"}
        </button>
      )}
      {state.message && (
        <p role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "text-sm text-danger" : "text-sm text-success"}>
          {state.message}
        </p>
      )}
    </form>
  );
}
