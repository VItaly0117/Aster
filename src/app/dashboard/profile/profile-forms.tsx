"use client";

import { useActionState, useEffect } from "react";
import { useToast } from "@/components/toast-provider";
import { FormError, FormField, submitButtonClassName } from "@/components/form-field";
import { INITIAL_PROFILE_FORM_STATE, type ProfileFormState } from "@/lib/profile";
import { changePassword, updateProfile } from "./actions";
import { alertClassName } from "@/lib/ui-variants";

function FormSuccess({ state }: { state: ProfileFormState }) {
  const notify = useToast();
  useEffect(() => {
    if (state.status === "success") notify(state.message ?? "Changes saved.");
    if (state.status === "error") notify(state.message ?? "Please check the form details.", "error");
  }, [state, notify]);
  if (state.status !== "success" || !state.message) {
    return null;
  }
  return (
    <p role="status" className={alertClassName("success")}>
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
      <FormField label="First name" name="firstName" defaultValue={firstName} autoComplete="given-name" error={errors.firstName} />
      <FormField label="Last name" name="lastName" defaultValue={lastName} autoComplete="family-name" error={errors.lastName} />
      <FormField
        label="Avatar link (optional)"
        name="avatarUrl"
        type="url"
        placeholder="https://..."
        defaultValue={avatarUrl ?? ""}
        error={errors.avatarUrl}
      />
      <button type="submit" disabled={isPending} className={submitButtonClassName}>
        {isPending ? "Saving..." : "Save"}
      </button>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, formAction, isPending] = useActionState(changePassword, INITIAL_PROFILE_FORM_STATE);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="mt-4 space-y-4">
      <FormSuccess state={state} />
      <FormError message={state.status === "error" ? (state.message ?? null) : null} />
      <FormField
        label="Current password"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword}
      />
      <FormField
        label="New password"
        name="newPassword"
        type="password"
        autoComplete="new-password"
        error={errors.newPassword}
      />
      <FormField
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword}
      />
      <button type="submit" disabled={isPending} className={submitButtonClassName}>
        {isPending ? "Saving..." : "Change password"}
      </button>
    </form>
  );
}
