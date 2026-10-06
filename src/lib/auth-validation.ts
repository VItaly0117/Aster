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
  .string({ error: "Вкажіть email" })
  .transform(normalizeEmail)
  .pipe(z.email({ error: "Некоректний формат email" }));

const passwordSchema = z
  .string({ error: "Вкажіть пароль" })
  .min(PASSWORD_MIN_LENGTH, {
    error: `Пароль має містити щонайменше ${PASSWORD_MIN_LENGTH} символів`,
  })
  .max(PASSWORD_MAX_LENGTH, {
    error: `Пароль має містити не більше ${PASSWORD_MAX_LENGTH} символів`,
  });

function nameSchema(emptyMessage: string) {
  return z
    .string({ error: emptyMessage })
    .trim()
    .min(1, { error: emptyMessage })
    .max(NAME_MAX_LENGTH, { error: `Не більше ${NAME_MAX_LENGTH} символів` });
}

export const registerSchema = z.object({
  firstName: nameSchema("Вкажіть ім'я"),
  lastName: nameSchema("Вкажіть прізвище"),
  email: emailSchema,
  password: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;

// Схема форми реєстрації: те саме + підтвердження пароля (на API не передається).
export const registerFormSchema = registerSchema
  .extend({ confirmPassword: z.string({ error: "Підтвердіть пароль" }) })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Паролі не збігаються",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  // На вході не перевіряємо мінімальну довжину — інакше повідомлення підказувало б
  // про правила пароля замість загального "невірний email або пароль".
  password: z.string({ error: "Вкажіть пароль" }).min(1, { error: "Вкажіть пароль" }),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string({ error: "Відсутній токен" }).min(1, { error: "Відсутній токен" }),
  password: passwordSchema,
});

export const resetPasswordFormSchema = resetPasswordSchema
  .extend({ confirmPassword: z.string({ error: "Підтвердіть пароль" }) })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Паролі не збігаються",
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
    return "Не вдалося увійти через помилку сервера. Спробуйте пізніше.";
  }
  if (code === LOGIN_ERROR_CODES.accountBlocked) {
    return "Ваш акаунт заблоковано. Зверніться до адміністратора.";
  }
  if (code === LOGIN_ERROR_CODES.tooManyAttempts) {
    return "Забагато спроб входу. Спробуйте пізніше.";
  }
  return "Невірний email або пароль";
}
