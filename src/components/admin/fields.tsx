import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import type { AdminFormState } from "@/lib/admin-form-state";

// Поля форм адмінки (Епіки 3, 13–14). Лише розмітка; валідує сервер.

const controlClassName =
  "mt-1 block w-full rounded-control border border-line-strong px-3 py-2 text-sm aria-invalid:border-red-500";

function FieldShell({ label, fieldId, error, hint, children }: { label: string; fieldId: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block" htmlFor={fieldId}>
      <span className="text-sm font-medium">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && (
        <span id={`${fieldId}-error`} className="mt-1 block text-sm text-red-600">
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
      className={`rounded-control px-3 py-2 text-sm ${isError ? "bg-danger-soft text-danger" : "bg-success-soft text-success"}`}
    >
      {state.message}
    </p>
  );
}

export const primaryButtonClassName =
  "rounded-control bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60";
export const secondaryButtonClassName =
  "rounded-control border border-line-strong px-3 py-1.5 text-sm hover:bg-surface-muted disabled:opacity-60";
export const dangerButtonClassName =
  "rounded-control border border-danger-line px-3 py-1.5 text-sm text-danger hover:bg-danger-soft disabled:opacity-60";
