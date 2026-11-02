"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { FormError, FormField, submitButtonClassName } from "@/components/form-field";
import { PasswordStrengthMeter } from "@/components/password-strength-meter";
import { DEFAULT_AUTHENTICATED_PATH } from "@/lib/access-control";
import { registerFormSchema, validateInput, type FieldErrors } from "@/lib/auth-validation";

type RegisterErrorResponse = { error?: string; fieldErrors?: FieldErrors };

export function RegisterForm() {
  const router = useRouter();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Поля лишаються некерованими; для індикатора лише читаємо поточні значення з форми.
  const [meterInput, setMeterInput] = useState({ password: "", userInputs: [] as string[] });

  function handleChange(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const field = (name: string) => String(formData.get(name) ?? "");
    setMeterInput({
      password: field("password"),
      userInputs: [field("firstName"), field("lastName"), field("email").split("@")[0]],
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const validation = validateInput(registerFormSchema, {
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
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

    const { firstName, lastName, email, password } = validation.data;
    const payload = { firstName, lastName, email, password };
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as RegisterErrorResponse;
        setFieldErrors(body.fieldErrors ?? {});
        setFormError(body.error ?? "We could not create your account. Please try again.");
        setIsSubmitting(false);
        return;
      }

      const signInResult = await signIn("credentials", {
        email: payload.email,
        password: payload.password,
        redirect: false,
      });
      if (!signInResult || signInResult.error) {
        // Акаунт створено, але автоматичний вхід не вдався — нехай користувач увійде сам.
        router.push("/login");
        return;
      }
      router.push(DEFAULT_AUTHENTICATED_PATH);
      router.refresh();
    } catch {
      setFormError("Network error. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} onChange={handleChange} noValidate className="mt-6 space-y-4">
      <FormError message={formError} />
      <FormField label="First name" name="firstName" autoComplete="given-name" error={fieldErrors.firstName} />
      <FormField label="Last name" name="lastName" autoComplete="family-name" error={fieldErrors.lastName} />
      <FormField label="Email" name="email" type="email" autoComplete="email" error={fieldErrors.email} />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        error={fieldErrors.password}
      />
      <PasswordStrengthMeter password={meterInput.password} userInputs={meterInput.userInputs} />
      <FormField
        label="Confirm password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        error={fieldErrors.confirmPassword}
      />
      <button type="submit" disabled={isSubmitting} className={submitButtonClassName}>
        {isSubmitting ? "Signing up..." : "Sign Up"}
      </button>
    </form>
  );
}
