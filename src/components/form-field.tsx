import type { InputHTMLAttributes } from "react";
import { FIELD_CONTROL_CLASS, FIELD_ERROR_CLASS, FIELD_LABEL_CLASS } from "@/lib/field-styles";
import { alertClassName, buttonClassName, cx } from "@/lib/ui-variants";

// Поле форми зі стилем Aster: підпис, поле, повідомлення про помилку (aria-invalid + aria-describedby).

type FormFieldProps = {
  label: string;
  name: string;
  error?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "name">;

export function FormField({ label, name, error, className, ...inputProps }: FormFieldProps) {
  const errorId = `${name}-error`;
  return (
    <label className="block">
      <span className={FIELD_LABEL_CLASS}>{label}</span>
      <input
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cx("mt-1.5", FIELD_CONTROL_CLASS, className)}
        {...inputProps}
      />
      {error && (
        <span id={errorId} className={cx("rise-in mt-1.5 block", FIELD_ERROR_CLASS)}>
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
    <p role="alert" className={cx("rise-in", alertClassName("danger"))}>
      {message}
    </p>
  );
}

export const submitButtonClassName = buttonClassName({ size: "lg", fullWidth: true });
