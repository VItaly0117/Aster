import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import type { AdminFormState } from "@/lib/admin-form-state";
import { FIELD_CONTROL_CLASS, FIELD_ERROR_CLASS, FIELD_HINT_CLASS, FIELD_LABEL_CLASS } from "@/lib/field-styles";
import { buttonClassName } from "@/lib/ui-variants";

// Поля форм адмінки (Епіки 3, 13–14). Лише розмітка; валідує сервер.

const controlClassName = `mt-1.5 ${FIELD_CONTROL_CLASS}`;

function FieldShell({ label, fieldId, error, hint, children }: { label: string; fieldId: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block" htmlFor={fieldId}>
      <span className={FIELD_LABEL_CLASS}>{label}</span>
      {children}
      {hint && !error && <span className={`mt-1.5 block ${FIELD_HINT_CLASS}`}>{hint}</span>}
      {error && (
        <span id={`${fieldId}-error`} className={`mt-1.5 block ${FIELD_ERROR_CLASS}`}>
          {error}
        </span>
      )}
    </label>
  );
}

type Common = { label: string; name: string; error?: string; hint?: string };

// id за замовчуванням = name; якщо на сторінці кілька однакових форм, передайте свій id.
export function TextInput({ label, name, error, hint, id, ...props }: Common & Omit<InputHTMLAttributes<HTMLInputElement>, "name">) {
  const fieldId = id ?? name;
  return (
    <FieldShell label={label} fieldId={fieldId} error={error} hint={hint}>
      <input id={fieldId} name={name} aria-invalid={error ? true : undefined} aria-describedby={error ? `${fieldId}-error` : undefined} className={controlClassName} {...props} />
    </FieldShell>
  );
}

export function TextArea({ label, name, error, hint, id, ...props }: Common & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "name">) {
  const fieldId = id ?? name;
  return (
    <FieldShell label={label} fieldId={fieldId} error={error} hint={hint}>
      <textarea id={fieldId} name={name} aria-invalid={error ? true : undefined} aria-describedby={error ? `${fieldId}-error` : undefined} className={controlClassName} {...props} />
    </FieldShell>
  );
}

export function Select({
  label,
  name,
  error,
  hint,
  options,
  id,
  ...props
}: Common & { options: { value: string; label: string }[] } & Omit<SelectHTMLAttributes<HTMLSelectElement>, "name">) {
  const fieldId = id ?? name;
  return (
    <FieldShell label={label} fieldId={fieldId} error={error} hint={hint}>
      <select id={fieldId} name={name} aria-invalid={error ? true : undefined} aria-describedby={error ? `${fieldId}-error` : undefined} className={controlClassName} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function FormMessage({ state }: { state: AdminFormState }) {
  if (state.status === "idle" || !state.message) {
    return null;
  }
  const isError = state.status === "error";
  return (
    <p
      role={isError ? "alert" : "status"}
      className={`rounded-control px-4 py-2.5 text-sm ${isError ? "bg-danger-soft text-danger" : "bg-success-soft text-success"}`}
    >
      {state.message}
    </p>
  );
}

export const primaryButtonClassName = buttonClassName();
export const secondaryButtonClassName = buttonClassName({ variant: "secondary", size: "sm" });
export const dangerButtonClassName = buttonClassName({ variant: "danger", size: "sm" });
