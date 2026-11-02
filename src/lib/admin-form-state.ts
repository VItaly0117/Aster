// Спільний стан Server Actions адмінки для useActionState (Епіки 3, 13–14).

export interface AdminFormState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
  /**
   * Надіслані значення при помилці. React 19 після Server Action скидає форму до defaultValue,
   * тож без цього користувач втратив би введене; форма бере ці значення як defaultValue.
   */
  values?: Record<string, string>;
}

export const INITIAL_ADMIN_FORM_STATE: AdminFormState = { status: "idle" };

export const SERVER_ERROR_STATE: AdminFormState = {
  status: "error",
  message: "We could not save your changes. Please try again later.",
};

/** Read a string field from FormData ("" when missing or a File). */
export function formString(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** Collect the submitted string values of the given fields (for AdminFormState.values). */
export function formValues(formData: FormData, fields: readonly string[]): Record<string, string> {
  return Object.fromEntries(fields.map((field) => [field, formString(formData, field)]));
}
