"use client";

import { useActionState } from "react";
import { dangerButtonClassName, FormMessage, primaryButtonClassName, secondaryButtonClassName } from "@/components/admin/fields";
import { INITIAL_ADMIN_FORM_STATE } from "@/lib/admin-form-state";
import { deleteCategoryAction, saveCategoryAction } from "./actions";

const inputClassName = "rounded-control border border-line-strong px-3 py-1.5 text-sm";

export function NewCategoryForm() {
  const [state, formAction, isPending] = useActionState(saveCategoryAction, INITIAL_ADMIN_FORM_STATE);
  return (
    <form action={formAction} className="space-y-2">
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col text-sm">
          <span className="mb-1 font-medium">Нова категорія</span>
          <input
            name="name"
            required
            maxLength={100}
            defaultValue={state.status === "error" ? state.values?.name : ""}
            className={`${inputClassName} w-64 max-w-full`}
          />
        </label>
        <button type="submit" disabled={isPending} className={primaryButtonClassName}>
          Додати
        </button>
      </div>
      <FormMessage state={state} />
    </form>
  );
}

export function CategoryRow({ id, name }: { id: string; name: string }) {
  const [saveState, saveAction, isSaving] = useActionState(saveCategoryAction, INITIAL_ADMIN_FORM_STATE);
  const [deleteState, deleteAction, isDeleting] = useActionState(deleteCategoryAction, INITIAL_ADMIN_FORM_STATE);
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <form action={saveAction} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="categoryId" value={id} />
          <input name="name" defaultValue={saveState.status === "error" ? (saveState.values?.name ?? name) : name} aria-label="Назва категорії" maxLength={100} className={`${inputClassName} w-56 max-w-full`} />
          <button type="submit" disabled={isSaving} className={secondaryButtonClassName}>
            Перейменувати
          </button>
        </form>
        <form action={deleteAction}>
          <input type="hidden" name="categoryId" value={id} />
          <button type="submit" disabled={isDeleting} className={dangerButtonClassName}>
            Видалити
          </button>
        </form>
      </div>
      <FormMessage state={saveState.status !== "idle" ? saveState : deleteState} />
    </div>
  );
}
