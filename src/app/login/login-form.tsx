"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { FormError, FormField, submitButtonClassName } from "@/components/form-field";
import { loginErrorMessage, loginSchema, validateInput, type FieldErrors } from "@/lib/auth-validation";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const validation = validateInput(loginSchema, {
      email: formData.get("email"),
      password: formData.get("password"),
    });
    setFormError(null);
    if (!validation.success) {
      setFieldErrors(validation.fieldErrors);
      return;
    }
    setFieldErrors({});
    setIsSubmitting(true);

    const result = await signIn("credentials", { ...validation.data, redirect: false });
    if (!result || result.error) {
      setFormError(loginErrorMessage(result?.error, result?.code));
      setIsSubmitting(false);
      return;
    }
    router.push(callbackUrl);
    // refresh() перерендерює серверні компоненти спільного layout (шапку) вже з новою сесією.
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
      <FormError message={formError} />
      <FormField label="Email" name="email" type="email" autoComplete="email" error={fieldErrors.email} />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        error={fieldErrors.password}
      />
      <button type="submit" disabled={isSubmitting} className={submitButtonClassName}>
        {isSubmitting ? "Logging in..." : "Log In"}
      </button>
    </form>
  );
}
