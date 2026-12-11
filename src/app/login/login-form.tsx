"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { FormError, FormField, submitButtonClassName } from "@/components/form-field";
import { loginErrorMessage, loginSchema, validateInput, type FieldErrors } from "@/lib/auth-validation";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Струшування форми на невдалий вхід. Клас знімаємо й ставимо знову, щоб анімація стартувала щоразу,
  // не перемонтовуючи форму (інакше зітреться введений email).
  function shake() {
    const form = formRef.current;
    if (!form) return;
    form.classList.remove("shake");
    void form.offsetWidth;
    form.classList.add("shake");
  }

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
      shake();
      setIsSubmitting(false);
      return;
    }
    router.push(callbackUrl);
    // refresh() перерендерює серверні компоненти спільного layout (шапку) вже з новою сесією.
    router.refresh();
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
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
