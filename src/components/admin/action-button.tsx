"use client";

import { useActionState } from "react";
import type { AdminFormState } from "@/lib/admin-form-state";
import { INITIAL_ADMIN_FORM_STATE } from "@/lib/admin-form-state";

// Кнопка, що викликає Server Action з прихованими полями й показує помилку поруч
// (вгору/вниз, видалити матеріал тощо). Права перевіряє сама дія (requireAdmin).

export function ActionButton({
  action,
  fields,
  label,
  ariaLabel,
  className,
}: {
  action: (state: AdminFormState, formData: FormData) => Promise<AdminFormState>;
  fields: Record<string, string>;
  label: string;
  ariaLabel?: string;
  className?: string;
}) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_ADMIN_FORM_STATE);
  return (
    <form action={formAction} className="inline-flex flex-col items-start">
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button type="submit" disabled={isPending} aria-label={ariaLabel} className={className}>
        {label}
      </button>
      {state.status === "error" && state.message && (
        <span role="alert" className="mt-1 max-w-64 text-xs text-red-700">
          {state.message}
        </span>
      )}
    </form>
  );
}
