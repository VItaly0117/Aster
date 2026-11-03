"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { FormError, FormField, submitButtonClassName } from "@/components/form-field";
import { PasswordStrengthMeter } from "@/components/password-strength-meter";
import { resetPasswordFormSchema, validateInput, type FieldErrors } from "@/lib/auth-validation";

type ResetConfirmResponse = { error?: string; fieldErrors?: FieldErrors };

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [password, setPassword] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const validation = validateInput(resetPasswordFormSchema, {
      token,
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    });
    setFormError(null);
    if (!validation.success) {
      setFieldErrors(validation.fieldErrors);
      return;
    }
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/password-reset/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: validation.data.password }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as ResetConfirmResponse;
        setFieldErrors(body.fieldErrors ?? {});
        setFormError(body.error ?? "We could not change your password. Please try again.");
        setIsSubmitting(false);
        return;
      }
      router.push("/login?reset=1");
    } catch {
      setFormError("Network error. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
      <FormError message={formError} />
      <FormField
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        error={fieldErrors.password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <PasswordStrengthMeter password={password} />
      <FormField
        label="Confirm password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        error={fieldErrors.confirmPassword}
      />
      <button type="submit" disabled={isSubmitting} className={submitButtonClassName}>
        {isSubmitting ? "Saving..." : "Change password"}
      </button>
    </form>
  );
}
