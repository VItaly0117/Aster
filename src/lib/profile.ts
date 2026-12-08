import { LOCAL_IMAGE_PATH } from "./form-fields";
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
      .union([
        z.string().regex(LOCAL_IMAGE_PATH),
        z.url({ protocol: /^https?$/ }).max(AVATAR_URL_MAX_LENGTH),
      ], { error: "Enter a link that starts with http:// or https://" })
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
      .string({ error: "Enter your current password" })
      .min(1, { error: "Enter your current password" }),
    newPassword: registerSchema.shape.password,
    confirmPassword: z.string({ error: "Confirm password" }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    error: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    error: "The new password must be different from the current one",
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
