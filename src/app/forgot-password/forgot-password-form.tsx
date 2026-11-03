"use client";

import { useState, type FormEvent } from "react";
import { FormError, FormField, submitButtonClassName } from "@/components/form-field";
import { forgotPasswordSchema, validateInput, type FieldErrors } from "@/lib/auth-validation";

type ResetRequestResponse = {
  message?: string;
  resetUrl?: string | null;
  error?: string;
  fieldErrors?: FieldErrors;
};

export function ForgotPasswordForm() {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<{ message: string; resetUrl: string | null } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const validation = validateInput(forgotPasswordSchema, { email: formData.get("email") });
    setFormError(null);
    setResult(null);
    if (!validation.success) {
      setFieldErrors(validation.fieldErrors);
      return;
    }
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/password-reset/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.data),
      });
      const body = (await response.json().catch(() => ({}))) as ResetRequestResponse;
      if (!response.ok) {
        setFieldErrors(body.fieldErrors ?? {});
        setFormError(body.error ?? "We could not create the link. Please try again.");
        return;
      }
      setResult({ message: body.message ?? "", resetUrl: body.resetUrl ?? null });
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FormError message={formError} />
        <FormField label="Email" name="email" type="email" autoComplete="email" error={fieldErrors.email} />
        <button type="submit" disabled={isSubmitting} className={submitButtonClassName}>
          {isSubmitting ? "Please wait..." : "Get reset link"}
        </button>
      </form>
      {result && (
        <div className="mt-6 rounded-control bg-brand-soft px-4 py-3 text-sm text-foreground">
          <p>{result.message}</p>
          {/* Навчальна версія: посилання показується на екрані замість листа на пошту. */}
          {result.resetUrl && (
            <p className="mt-2 break-all">
              Link (shown here instead of an email):{" "}
              <a className="font-semibold text-brand underline" href={result.resetUrl}>
                {result.resetUrl}
              </a>
            </p>
          )}
        </div>
      )}
    </>
  );
}
