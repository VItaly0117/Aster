import { z } from "zod";
import "./zod-config";
import { registerSchema } from "./auth-validation";

// Чиста валідація профілю (Епік 2). Правила імені та пароля беремо з реєстрації
// (src/lib/auth-validation.ts), щоб вони не розійшлися.

const AVATAR_URL_MAX_LENGTH = 2048;

// Аватар необов'язковий: порожнє поле форми -> null (видалити аватар).
const avatarUrlSchema = z
  .string()
  .trim()
  .transform((value) => (value === "" ? null : value))
  .pipe(
    z
      .url({ protocol: /^https?$/, error: "Вкажіть посилання, що починається з http:// або https://" })
      .max(AVATAR_URL_MAX_LENGTH, { error: "Посилання задовге" })
      .nullable(),
  );

export const profileSchema = z.object({
  firstName: registerSchema.shape.firstName,
  lastName: registerSchema.shape.lastName,
  avatarUrl: avatarUrlSchema.optional().transform((value) => value ?? null),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ error: "Вкажіть поточний пароль" })
      .min(1, { error: "Вкажіть поточний пароль" }),
    newPassword: registerSchema.shape.password,
    confirmPassword: z.string({ error: "Підтвердіть пароль" }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    error: "Паролі не збігаються",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    error: "Новий пароль має відрізнятися від поточного",
    path: ["newPassword"],
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

/** Стан Server Action для форм профілю (useActionState). */
export interface ProfileFormState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
}

export const INITIAL_PROFILE_FORM_STATE: ProfileFormState = { status: "idle" };
