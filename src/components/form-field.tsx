import type { InputHTMLAttributes } from "react";
import { alertClassName } from "@/lib/ui-variants";

// Мінімальне поле форми для сторінок авторизації (Епік 1). Дизайн — окремий етап (Епік 18).

type FormFieldProps = {
  label: string;
  name: string;
  error?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "name">;

export function FormField({ label, name, error, ...inputProps }: FormFieldProps) {
  const errorId = `${name}-error`;
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="mt-1 block w-full rounded-control border border-line-strong px-3 py-2 aria-invalid:border-red-500"
        {...inputProps}
      />
      {error && (
        <span id={errorId} className="mt-1 block text-sm text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }
  return (
    <p role="alert" className={alertClassName("danger")}>
      {message}
    </p>
  );
}

export const submitButtonClassName =
  "w-full rounded-control bg-brand px-4 py-2 font-medium text-white disabled:opacity-60";
