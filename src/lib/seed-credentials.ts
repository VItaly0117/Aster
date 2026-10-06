export interface SeedEnv { DATABASE_URL?: string; SEED_ADMIN_PASSWORD?: string; SEED_STUDENT_PASSWORD?: string }

export type SeedCredentials =
  | { ok: true; admin: string; student: string; adminIsDefault: boolean }
  | { ok: false; error: "admin_password_required" | "admin_password_weak"; message: string };

const DEFAULT_ADMIN = "Admin123!";
const DEFAULT_STUDENT = "Student123!";
const MIN_LOCAL_LENGTH = 8;
const MIN_REMOTE_LENGTH = 12;
const MIN_STUDENT_LENGTH = 8;

function isLocalUrl(url: string | undefined): boolean {
  // Відсутній або некоректний URL вважаємо віддаленим задля безпеки за замовчуванням
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1" || parsed.hostname === "[::1]";
  } catch {
    return false;
  }
}

/** Визначає безпечні паролі для ініціалізації бази даних на основі оточення. */
export function resolveSeedCredentials(env: SeedEnv): SeedCredentials {
  const isLocal = isLocalUrl(env.DATABASE_URL);
  const rawAdmin = env.SEED_ADMIN_PASSWORD?.trim() || "";
  const rawStudent = env.SEED_STUDENT_PASSWORD?.trim() || "";

  if (isLocal) {
    if (rawAdmin && rawAdmin.length < MIN_LOCAL_LENGTH) {
      return { ok: false, error: "admin_password_weak", message: "Пароль адміністратора має містити щонайменше 8 символів" };
    }
  } else {
    // Запобігає випадковому створенню загальнодоступного адміна у відкритій мережі
    if (!rawAdmin) {
      return { ok: false, error: "admin_password_required", message: "Для не локальної бази даних обов'язково встановіть SEED_ADMIN_PASSWORD" };
    }
    if (rawAdmin.length < MIN_REMOTE_LENGTH || rawAdmin === DEFAULT_ADMIN) {
      return { ok: false, error: "admin_password_weak", message: "Для віддаленої бази пароль адміна має бути від 12 символів і не стандартний" };
    }
  }

  // Обмеження на власний пароль студента зменшує вірогідність компрометації навіть для публічного акаунта
  if (rawStudent && rawStudent.length < MIN_STUDENT_LENGTH) {
    return { ok: false, error: "admin_password_weak", message: "Пароль студента надто короткий (мінімум 8 символів)" };
  }

  const adminIsDefault = isLocal && !rawAdmin;
  const admin = adminIsDefault ? DEFAULT_ADMIN : rawAdmin;
  const student = rawStudent || DEFAULT_STUDENT;

  return { ok: true, admin, student, adminIsDefault };
}
