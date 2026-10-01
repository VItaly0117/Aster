"use client";

import { useActionState, useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";
import { FormError, FormField, submitButtonClassName } from "@/components/form-field";
import { PasswordStrengthMeter } from "@/components/password-strength-meter";
import { INITIAL_PROFILE_FORM_STATE, type ProfileFormState } from "@/lib/profile";
import { changePassword, updateProfile } from "./actions";

function FormSuccess({ state }: { state: ProfileFormState }) {
  const notify = useToast();
  useEffect(() => {
    if (state.status === "success") notify(state.message ?? "Зміни збережено.");
    if (state.status === "error") notify(state.message ?? "Перевірте дані форми.", "error");
  }, [state, notify]);
  if (state.status !== "success" || !state.message) {
    return null;
  }
  return (
    <p role="status" className="rounded bg-green-50 px-3 py-2 text-sm text-green-700">
      {state.message}
    </p>
  );
}

export function ProfileForm({
  firstName,
  lastName,
  avatarUrl,
}: {
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
}) {
  const [state, formAction, isPending] = useActionState(updateProfile, INITIAL_PROFILE_FORM_STATE);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="mt-4 space-y-4">
      <FormSuccess state={state} />
      <FormError message={state.status === "error" ? (state.message ?? null) : null} />
      <FormField label="Ім'я" name="firstName" defaultValue={firstName} autoComplete="given-name" error={errors.firstName} />
      <FormField label="Прізвище" name="lastName" defaultValue={lastName} autoComplete="family-name" error={errors.lastName} />
      <FormField
        label="Посилання на аватар (необов'язково)"
        name="avatarUrl"
        type="url"
        placeholder="https://..."
        defaultValue={avatarUrl ?? ""}
        error={errors.avatarUrl}
      />
      <button type="submit" disabled={isPending} className={submitButtonClassName}>
        {isPending ? "Збереження..." : "Зберегти"}
      </button>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, formAction, isPending] = useActionState(changePassword, INITIAL_PROFILE_FORM_STATE);
  const errors = state.fieldErrors ?? {};
  const [newPassword, setNewPassword] = useState("");

  return (
    <form action={formAction} noValidate className="mt-4 space-y-4">
      <FormSuccess state={state} />
      <FormError message={state.status === "error" ? (state.message ?? null) : null} />
      <FormField
        label="Поточний пароль"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword}
      />
      <FormField
        label="Новий пароль"
        name="newPassword"
        type="password"
        autoComplete="new-password"
        onChange={(event) => setNewPassword(event.target.value)}
        error={errors.newPassword}
      />
      <PasswordStrengthMeter password={newPassword} />
      <FormField
        label="Підтвердіть новий пароль"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword}
      />
      <button type="submit" disabled={isPending} className={submitButtonClassName}>
        {isPending ? "Збереження..." : "Змінити пароль"}
      </button>
    </form>
  );
}
