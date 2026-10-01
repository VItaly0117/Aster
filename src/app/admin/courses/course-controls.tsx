"use client";

import { useActionState } from "react";
import { dangerButtonClassName, FormMessage, secondaryButtonClassName } from "@/components/admin/fields";
import { INITIAL_ADMIN_FORM_STATE } from "@/lib/admin-form-state";
import { deleteCourse, toggleCoursePublished } from "./actions";

export function PublishToggle({ courseId, isPublished, compact = false }: { courseId: string; isPublished: boolean; compact?: boolean }) {
  const [state, formAction, isPending] = useActionState(toggleCoursePublished, INITIAL_ADMIN_FORM_STATE);
  return (
    <form action={formAction} className="flex flex-col items-start gap-1">
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="publish" value={isPublished ? "0" : "1"} />
      <button type="submit" disabled={isPending} className={secondaryButtonClassName}>
        {isPublished ? "Зняти з публікації" : "Опублікувати"}
      </button>
      {compact ? (
        state.status === "error" && <p role="alert" className="max-w-56 text-xs text-red-700">{state.message}</p>
      ) : (
        <FormMessage state={state} />
      )}
    </form>
  );
}

export function DeleteCourseForm({ courseId }: { courseId: string }) {
  const [state, formAction, isPending] = useActionState(deleteCourse, INITIAL_ADMIN_FORM_STATE);
  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="courseId" value={courseId} />
      <FormMessage state={state} />
      <button type="submit" disabled={isPending} className={dangerButtonClassName}>
        {isPending ? "Видалення..." : "Так, видалити курс назавжди"}
      </button>
    </form>
  );
}
