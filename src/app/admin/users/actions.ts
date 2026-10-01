"use server";

import { revalidatePath } from "next/cache";
import { parseAdminUserIntent } from "@/lib/admin-user-rules";
import { applyAdminUserAction } from "@/lib/admin-users-data";
import { requireAdmin } from "@/lib/auth-guards";

// Server Action адмін-панелі користувачів (Епік 13). layout НЕ захищає Server Actions —
// їх можна викликати прямим POST, тому requireAdmin() тут обов'язковий (свіжа роль із БД).

export interface AdminUserFormState {
  status: "idle" | "success" | "error";
  message?: string;
}

const SUCCESS_MESSAGES = {
  // Proxy пускає в /admin за роллю з JWT, тож нова роль адміна діє після повторного входу.
  // Зниження ролі й блокування діють одразу: гарди звіряють роль і блокування з БД.
  "role:ADMIN": "Користувача призначено адміністратором. Доступ до адмін-панелі з'явиться після його повторного входу.",
  "role:STUDENT": "Роль змінено на «студент».",
  block: "Користувача заблоковано. Його сесію буде завершено при наступному запиті.",
  unblock: "Користувача розблоковано.",
} as const;

export async function updateAdminUser(
  _previous: AdminUserFormState,
  formData: FormData,
): Promise<AdminUserFormState> {
  const admin = await requireAdmin();

  const intent = formData.get("intent");
  const action = parseAdminUserIntent(intent);
  const targetId = formData.get("userId");
  if (!action || typeof targetId !== "string" || targetId === "") {
    return { status: "error", message: "Некоректний запит." };
  }

  try {
    const result = await applyAdminUserAction(admin.id, targetId, action);
    if (!result.ok) {
      return { status: "error", message: result.message };
    }
    revalidatePath("/admin", "layout");
    return {
      status: "success",
      message: result.changed ? SUCCESS_MESSAGES[intent as keyof typeof SUCCESS_MESSAGES] : "Змін немає.",
    };
  } catch (error) {
    console.error("[admin/users] updateAdminUser:", error);
    return { status: "error", message: "Не вдалося зберегти зміни. Спробуйте пізніше." };
  }
}
