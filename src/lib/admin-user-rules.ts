// Правила безпеки для дій адміністратора над користувачами (Епік 13).
// Чиста функція: транзакція в src/lib/admin-users-data.ts блокує рядки активних адмінів
// (SELECT ... FOR UPDATE), рахує їх і лише потім викликає checkAdminUserAction — так
// перевірка «останній адмін» атомарна, а не гонка «прочитав, потім записав».

export type UserRole = "STUDENT" | "ADMIN";

export type AdminUserAction =
  | { type: "setRole"; role: UserRole }
  | { type: "setBlocked"; blocked: boolean };

export interface AdminUserTarget {
  id: string;
  role: UserRole;
  isBlocked: boolean;
}

export interface AdminUserRuleInput {
  /** Адміністратор, який виконує дію. */
  actorId: string;
  /** null — користувача не знайдено. */
  target: AdminUserTarget | null;
  action: AdminUserAction;
  /** Кількість активних (ADMIN і не заблокованих) адмінів, враховуючи target. */
  activeAdminCount: number;
}

export type AdminUserRuleCode = "not_found" | "cannot_block_self" | "cannot_demote_self" | "last_admin";

export type AdminUserRuleResult =
  | { ok: true; changed: boolean }
  | { ok: false; code: AdminUserRuleCode; message: string };

const MESSAGES: Record<AdminUserRuleCode, string> = {
  not_found: "User not found. They may have been deleted already.",
  cannot_block_self: "You cannot block your own account.",
  cannot_demote_self: "You cannot remove the administrator role from yourself.",
  last_admin:
    "This is the last active administrator. Make another user an administrator first, otherwise the admin panel becomes unavailable.",
};

function reject(code: AdminUserRuleCode): AdminUserRuleResult {
  return { ok: false, code, message: MESSAGES[code] };
}

function isNoop(target: AdminUserTarget, action: AdminUserAction): boolean {
  return action.type === "setRole" ? target.role === action.role : target.isBlocked === action.blocked;
}

/** Whether the action takes an active admin out of the active-admin set. */
function removesActiveAdmin(target: AdminUserTarget, action: AdminUserAction): boolean {
  const isActiveAdmin = target.role === "ADMIN" && !target.isBlocked;
  if (!isActiveAdmin) {
    return false;
  }
  return action.type === "setRole" ? action.role !== "ADMIN" : action.blocked;
}

export function checkAdminUserAction(input: AdminUserRuleInput): AdminUserRuleResult {
  const { actorId, target, action, activeAdminCount } = input;
  if (target === null) {
    return reject("not_found");
  }
  if (isNoop(target, action)) {
    return { ok: true, changed: false };
  }

  if (target.id === actorId) {
    if (action.type === "setBlocked" && action.blocked) {
      return reject("cannot_block_self");
    }
    if (action.type === "setRole" && action.role !== "ADMIN") {
      return reject("cannot_demote_self");
    }
  }

  if (removesActiveAdmin(target, action) && activeAdminCount <= 1) {
    return reject("last_admin");
  }

  return { ok: true, changed: true };
}

export function toUserUpdateData(action: AdminUserAction): { role: UserRole } | { isBlocked: boolean } {
  return action.type === "setRole" ? { role: action.role } : { isBlocked: action.blocked };
}

/** Parse the `intent` button value of the admin users form; anything unknown -> null. */
export function parseAdminUserIntent(value: unknown): AdminUserAction | null {
  switch (value) {
    case "role:ADMIN":
      return { type: "setRole", role: "ADMIN" };
    case "role:STUDENT":
      return { type: "setRole", role: "STUDENT" };
    case "block":
      return { type: "setBlocked", blocked: true };
    case "unblock":
      return { type: "setBlocked", blocked: false };
    default:
      return null;
  }
}
