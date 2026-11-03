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
      return { ok: false, error: "admin_password_weak", message: "The administrator password must be at least 8 characters long" };
    }
  } else {
    // Запобігає випадковому створенню загальнодоступного адміна у відкритій мережі
    if (!rawAdmin) {
      return { ok: false, error: "admin_password_required", message: "For a non-local database you must set SEED_ADMIN_PASSWORD" };
    }
    if (rawAdmin.length < MIN_REMOTE_LENGTH || rawAdmin === DEFAULT_ADMIN) {
      return { ok: false, error: "admin_password_weak", message: "For a remote database the admin password must be at least 12 characters and not the default one" };
    }
  }

  // Обмеження на власний пароль студента зменшує вірогідність компрометації навіть для публічного акаунта
  if (rawStudent && rawStudent.length < MIN_STUDENT_LENGTH) {
    return { ok: false, error: "admin_password_weak", message: "The student password is too short (minimum 8 characters)" };
  }

  const adminIsDefault = isLocal && !rawAdmin;
  const admin = adminIsDefault ? DEFAULT_ADMIN : rawAdmin;
  const student = rawStudent || DEFAULT_STUDENT;

  return { ok: true, admin, student, adminIsDefault };
}
