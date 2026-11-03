import { z } from "zod";
import "./zod-config";

// Чиста (без БД) логіка валідації для Епіка 1 — використовується і на клієнті
// (форми), і на сервері (API-роути, authorize() в Auth.js).

export const PASSWORD_MIN_LENGTH = 8;
// bcrypt враховує лише перші 72 байти пароля — довший пароль мовчки обрізався б.
export const PASSWORD_MAX_LENGTH = 72;
const NAME_MAX_LENGTH = 100;

export const LOGIN_ERROR_CODES = {
  invalidCredentials: "invalid_credentials",
  accountBlocked: "account_blocked",
  tooManyAttempts: "too_many_attempts",
} as const;

export type LoginErrorCode = (typeof LOGIN_ERROR_CODES)[keyof typeof LOGIN_ERROR_CODES];

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

// Нормалізуємо ДО перевірки формату, щоб "  User@Mail.com " пройшов валідацію
// і одразу потрапив у БД у канонічному вигляді.
const emailSchema = z
  .string({ error: "Enter your email" })
  .transform(normalizeEmail)
  .pipe(z.email({ error: "Invalid email format" }));

const passwordSchema = z
  .string({ error: "Enter your password" })
  .min(PASSWORD_MIN_LENGTH, {
    error: `The password must be at least ${PASSWORD_MIN_LENGTH} characters long`,
  })
  .max(PASSWORD_MAX_LENGTH, {
    error: `The password can be at most ${PASSWORD_MAX_LENGTH} characters long`,
  });

function nameSchema(emptyMessage: string) {
  return z
    .string({ error: emptyMessage })
    .trim()
    .min(1, { error: emptyMessage })
    .max(NAME_MAX_LENGTH, { error: `At most ${NAME_MAX_LENGTH} characters` });
}

export const registerSchema = z.object({
  firstName: nameSchema("Enter your first name"),
  lastName: nameSchema("Enter your last name"),
  email: emailSchema,
  password: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;

// Схема форми реєстрації: те саме + підтвердження пароля (на API не передається).
export const registerFormSchema = registerSchema
  .extend({ confirmPassword: z.string({ error: "Confirm password" }) })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  // На вході не перевіряємо мінімальну довжину — інакше повідомлення підказувало б
  // про правила пароля замість загального "невірний email або пароль".
  password: z.string({ error: "Enter your password" }).min(1, { error: "Enter your password" }),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string({ error: "The token is missing" }).min(1, { error: "The token is missing" }),
  password: passwordSchema,
});

export const resetPasswordFormSchema = resetPasswordSchema
  .extend({ confirmPassword: z.string({ error: "Confirm password" }) })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type FieldErrors = Record<string, string>;

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; fieldErrors: FieldErrors };

/** Validate input against a schema and flatten errors to one message per field. */
export function validateInput<T>(schema: z.ZodType<T>, input: unknown): ValidationResult<T> {
  const result = schema.safeParse(input);
  if (result.success) {
    return { success: true, data: result.data };
  }

  const fieldErrors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path.length > 0 ? String(issue.path[0]) : "form";
    // Показуємо лише першу помилку поля — так форма не "кричить" кількома рядками.
    if (!(field in fieldErrors)) {
      fieldErrors[field] = issue.message;
    }
  }
  return { success: false, fieldErrors };
}

export function validateRegistrationInput(input: unknown): ValidationResult<RegisterInput> {
  return validateInput(registerSchema, input);
}

/**
 * Map the `error`/`code` pair returned by next-auth's client `signIn()` to a UI message.
 * "CredentialsSignin" — відмова з authorize(); будь-що інше (напр. "Configuration") —
 * збій сервера/БД, і казати користувачу "невірний пароль" тоді було б неправдою.
 */
export function loginErrorMessage(error: string | undefined, code: string | undefined): string {
  if (error !== undefined && error !== "CredentialsSignin") {
    return "We could not log you in because of a server error. Please try again later.";
  }
  if (code === LOGIN_ERROR_CODES.accountBlocked) {
    return "Your account is blocked. Contact an administrator.";
  }
  if (code === LOGIN_ERROR_CODES.tooManyAttempts) {
    return "Too many log-in attempts. Please try again later.";
  }
  return "Incorrect email or password";
}
