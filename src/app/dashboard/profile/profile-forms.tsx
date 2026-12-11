"use client";

import Image from "next/image";
import { useActionState, useEffect, useState } from "react";
import { Award, Pencil } from "lucide-react";
import { useToast } from "@/components/toast-provider";
import { FormError, FormField } from "@/components/form-field";
import { FIELD_CONTROL_CLASS, FIELD_HINT_CLASS, FIELD_LABEL_CLASS } from "@/lib/field-styles";
import { INITIAL_PROFILE_FORM_STATE, type ProfileFormState } from "@/lib/profile";
import { alertClassName, buttonClassName, cx } from "@/lib/ui-variants";
import { changePassword, updateProfile } from "./actions";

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
  email,
  avatarUrl,
}: {
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
}) {
  const [state, formAction, isPending] = useActionState(updateProfile, INITIAL_PROFILE_FORM_STATE);
  const [currentFirst, setCurrentFirst] = useState(firstName);
  const [currentLast, setCurrentLast] = useState(lastName);
  const [avatarInput, setAvatarInput] = useState(avatarUrl ?? "");
  const errors = state.fieldErrors ?? {};
  const previewUrl = avatarInput.trim();
  const canPreview = previewUrl.startsWith("/") || /^https?:\/\//.test(previewUrl);

  return (
    <form action={formAction} noValidate className="mt-6 flex flex-col gap-6">
      <FormSuccess state={state} />
      <FormError message={state.status === "error" ? (state.message ?? null) : null} />

      <div className="flex flex-wrap items-center gap-5">
        <div className="relative shrink-0">
          <div className="relative flex size-[88px] items-center justify-center overflow-hidden rounded-full bg-brand-soft font-display text-2xl text-brand">
            {canPreview ? (
              <Image alt="" className="object-cover" fill sizes="88px" src={previewUrl} unoptimized={/^https?:/.test(previewUrl)} />
            ) : (
              (currentFirst || firstName).charAt(0).toUpperCase()
            )}
          </div>
          <span
            aria-hidden="true"
            className="absolute bottom-0 right-0 flex size-[30px] items-center justify-center rounded-full bg-brand-fill text-white shadow-card"
          >
            <Pencil className="size-3.5" />
          </span>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => document.getElementById("profile-avatar-input")?.focus()}
              className={buttonClassName({ variant: "secondary" })}
            >
              Change photo
            </button>
            {avatarInput && (
              <button
                type="button"
                onClick={() => setAvatarInput("")}
                className="text-xs font-medium text-muted hover:text-foreground"
              >
                Remove
              </button>
            )}
          </div>
          <p className="text-[11px] text-muted">Paste an image link (https://...) or a local /images/aster/ path.</p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          label="First name"
          name="firstName"
          value={currentFirst}
          onChange={(e) => setCurrentFirst(e.target.value)}
          autoComplete="given-name"
          error={errors.firstName}
        />
        <FormField
          label="Last name"
          name="lastName"
          value={currentLast}
          onChange={(e) => setCurrentLast(e.target.value)}
          autoComplete="family-name"
          error={errors.lastName}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={cx("block", FIELD_LABEL_CLASS)} htmlFor="profile-email">Email address</label>
          <input
            id="profile-email"
            type="email"
            value={email}
            readOnly
            disabled
            aria-readonly="true"
            className={cx("mt-1.5", FIELD_CONTROL_CLASS)}
          />
          <p className={cx("mt-1.5", FIELD_HINT_CLASS)}>Verified · Used for course updates and account access.</p>
        </div>
        <FormField
          id="profile-avatar-input"
          label="Avatar link (optional)"
          name="avatarUrl"
          type="url"
          placeholder="https://..."
          value={avatarInput}
          onChange={(e) => setAvatarInput(e.target.value)}
          error={errors.avatarUrl}
        />
      </div>

      <div className="flex items-start gap-3 rounded-[12px] bg-brand-soft p-4 text-xs leading-relaxed text-brand">
        <Award aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <p>
          Your certificates will use your full name:{" "}
          <strong className="font-semibold">
            {currentFirst.trim() || firstName} {currentLast.trim() || lastName}
          </strong>
          . Make sure it’s exactly how you’d like it to appear.
        </p>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={isPending} className={`${buttonClassName()} w-full sm:w-auto`}>
          {isPending ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, formAction, isPending] = useActionState(changePassword, INITIAL_PROFILE_FORM_STATE);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="mt-6 flex flex-col gap-5">
      <FormSuccess state={state} />
      <FormError message={state.status === "error" ? (state.message ?? null) : null} />
      <FormField
        label="Current password"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword}
      />
      <div className="grid gap-5 sm:grid-cols-2">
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
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-muted">At least 8 characters, with letters and numbers.</p>
        <button type="submit" disabled={isPending} className={`${buttonClassName()} w-full sm:w-auto`}>
          {isPending ? "Saving..." : "Update password"}
        </button>
      </div>
    </form>
  );
}
