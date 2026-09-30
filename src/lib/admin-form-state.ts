// Спільний стан Server Actions адмінки для useActionState (Епіки 3, 13–14).

export interface AdminFormState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
}

export const INITIAL_ADMIN_FORM_STATE: AdminFormState = { status: "idle" };

export const SERVER_ERROR_STATE: AdminFormState = {
  status: "error",
  message: "Не вдалося зберегти зміни. Спробуйте пізніше.",
};

/** Read a string field from FormData ("" when missing or a File). */
export function formString(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}
