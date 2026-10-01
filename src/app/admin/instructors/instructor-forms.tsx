"use client";

import { useActionState } from "react";
import { dangerButtonClassName, FormMessage, primaryButtonClassName, TextArea, TextInput } from "@/components/admin/fields";
import { INITIAL_ADMIN_FORM_STATE } from "@/lib/admin-form-state";
import { deleteInstructorAction, saveInstructorAction } from "./actions";

export function InstructorForm({
  instructor,
}: {
  instructor?: { id: string; fullName: string; bio: string | null; photoUrl: string | null };
}) {
  const [state, formAction, isPending] = useActionState(saveInstructorAction, INITIAL_ADMIN_FORM_STATE);
  const errors = state.fieldErrors ?? {};
  const submitted = state.status === "error" ? state.values : undefined;
  const prefix = instructor ? `i-${instructor.id}-` : "new-";
  return (
    <form action={formAction} noValidate className="space-y-3">
      {instructor && <input type="hidden" name="instructorId" value={instructor.id} />}
      <FormMessage state={state} />
      <div className="grid gap-3 sm:grid-cols-2">
        <TextInput label="Ім'я та прізвище" name="fullName" id={`${prefix}fullName`} defaultValue={submitted?.fullName ?? instructor?.fullName ?? ""} maxLength={150} error={errors.fullName} />
        <TextInput label="Фото (URL)" name="photoUrl" id={`${prefix}photoUrl`} type="url" placeholder="https://..." defaultValue={submitted?.photoUrl ?? instructor?.photoUrl ?? ""} error={errors.photoUrl} />
      </div>
      <TextArea label="Біографія" name="bio" id={`${prefix}bio`} rows={2} defaultValue={submitted?.bio ?? instructor?.bio ?? ""} maxLength={2000} error={errors.bio} />
      <button type="submit" disabled={isPending} className={primaryButtonClassName}>
        {instructor ? "Зберегти" : "Додати викладача"}
      </button>
    </form>
  );
}

export function DeleteInstructorButton({ instructorId }: { instructorId: string }) {
  const [state, formAction, isPending] = useActionState(deleteInstructorAction, INITIAL_ADMIN_FORM_STATE);
  return (
    <form action={formAction} className="space-y-1">
      <input type="hidden" name="instructorId" value={instructorId} />
      <button type="submit" disabled={isPending} className={dangerButtonClassName}>
        Видалити
      </button>
      <FormMessage state={state} />
    </form>
  );
}
