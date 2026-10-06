"use client";

import { useActionState } from "react";
import { updateAdminUser, type AdminUserFormState } from "./actions";

const INITIAL_STATE: AdminUserFormState = { status: "idle" };

// Колір межі НЕ входить у базовий набір: два класи border-* на одному елементі конфліктують, а переможця
// визначає порядок у згенерованому CSS, а не порядок у атрибуті class.
const baseButtonClassName = "rounded-control border px-2 py-1 text-xs disabled:opacity-50";
const buttonClassName = `${baseButtonClassName} border-line-strong hover:bg-surface-muted`;
const dangerButtonClassName = `${baseButtonClassName} border-danger-line text-danger hover:bg-danger-soft`;

export function UserRowActions({
  userId,
  role,
  isBlocked,
  isSelf,
}: {
  userId: string;
  role: "STUDENT" | "ADMIN";
  isBlocked: boolean;
  isSelf: boolean;
}) {
  const [state, formAction, isPending] = useActionState(updateAdminUser, INITIAL_STATE);

  return (
    <form action={formAction} className="flex flex-col items-start gap-1">
      <input type="hidden" name="userId" value={userId} />
      <div className="flex flex-wrap gap-1">
        {role === "STUDENT" ? (
          <button type="submit" name="intent" value="role:ADMIN" disabled={isPending} className={buttonClassName}>
            Зробити адміном
          </button>
        ) : (
          // Кнопки для себе приховуємо лише для зручності — заборону перевіряє сервер.
          !isSelf && (
            <button type="submit" name="intent" value="role:STUDENT" disabled={isPending} className={buttonClassName}>
              Зробити студентом
            </button>
          )
        )}
        {isBlocked ? (
          <button type="submit" name="intent" value="unblock" disabled={isPending} className={buttonClassName}>
            Розблокувати
          </button>
        ) : (
          !isSelf && (
            <button
              type="submit"
              name="intent"
              value="block"
              disabled={isPending}
              className={dangerButtonClassName}
            >
              Заблокувати
            </button>
          )
        )}
      </div>
      {state.status !== "idle" && state.message && (
        <p role={state.status === "error" ? "alert" : "status"} className={`text-xs ${state.status === "error" ? "text-danger" : "text-success"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
