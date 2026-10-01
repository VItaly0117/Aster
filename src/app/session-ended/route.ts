import { signOut } from "@/auth";
import { LOGIN_PATH } from "@/lib/access-control";

// Кінець «застарілої» сесії: користувача заблокували або видалили, а JWT-cookie ще жива.
// requireUser() (src/lib/auth-guards.ts) сюди редіректить; ми стираємо cookie й ведемо на /login.
// Не в /api, бо це не частина публічного REST API (див. public/openapi.yaml).
export async function GET() {
  await signOut({ redirectTo: LOGIN_PATH });
}
