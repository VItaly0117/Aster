"use client";

import { useActionState } from "react";
import { updateAdminUser, type AdminUserFormState } from "./actions";

const INITIAL_STATE: AdminUserFormState = { status: "idle" };

const buttonClassName =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 disabled:opacity-50";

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
              className={`${buttonClassName} border-red-300 text-red-700 hover:bg-red-50`}
            >
              Заблокувати
            </button>
          )
        )}
      </div>
      {state.status !== "idle" && state.message && (
        <p role={state.status === "error" ? "alert" : "status"} className={`text-xs ${state.status === "error" ? "text-red-700" : "text-green-700"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
