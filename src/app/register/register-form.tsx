"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { FormError, FormField, submitButtonClassName } from "@/components/form-field";
import { DEFAULT_AUTHENTICATED_PATH } from "@/lib/access-control";
import { PasswordStrengthMeter } from "@/components/password-strength-meter";
import { registerFormSchema, validateInput, type FieldErrors } from "@/lib/auth-validation";

type RegisterErrorResponse = { error?: string; fieldErrors?: FieldErrors };

export function RegisterForm() {
  const router = useRouter();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Для індикатора надійності: пароль не повинен містити ім'я чи email користувача.
  const [password, setPassword] = useState("");
  const [personal, setPersonal] = useState({ firstName: "", lastName: "", email: "" });
  const updatePersonal = (key: keyof typeof personal) => (event: ChangeEvent<HTMLInputElement>) =>
    setPersonal((current) => ({ ...current, [key]: event.target.value }));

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
        setFormError(body.error ?? "Не вдалося зареєструватися. Спробуйте ще раз.");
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
      setFormError("Помилка мережі. Спробуйте ще раз.");
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
      <FormError message={formError} />
      <FormField
        label="Ім'я"
        name="firstName"
        autoComplete="given-name"
        onChange={updatePersonal("firstName")}
        error={fieldErrors.firstName}
      />
      <FormField
        label="Прізвище"
        name="lastName"
        autoComplete="family-name"
        onChange={updatePersonal("lastName")}
        error={fieldErrors.lastName}
      />
      <FormField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        onChange={updatePersonal("email")}
        error={fieldErrors.email}
      />
      <FormField
        label="Пароль"
        name="password"
        type="password"
        autoComplete="new-password"
        onChange={(event) => setPassword(event.target.value)}
        error={fieldErrors.password}
      />
      <PasswordStrengthMeter
        password={password}
        userInputs={[personal.firstName, personal.lastName, personal.email.split("@")[0] ?? ""]}
      />
      <FormField
        label="Підтвердіть пароль"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        error={fieldErrors.confirmPassword}
      />
      <button type="submit" disabled={isSubmitting} className={submitButtonClassName}>
        {isSubmitting ? "Реєстрація..." : "Зареєструватися"}
      </button>
    </form>
  );
}
