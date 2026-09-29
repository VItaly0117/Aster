export type UserRole = "STUDENT" | "ADMIN";

export interface FreshUserRecord {
  role: UserRole;
  isBlocked: boolean;
  firstName: string;
  lastName: string;
}

export function applyFreshUser<T extends { role: UserRole; firstName: string; lastName: string }>(
  sessionUser: T,
  fresh: FreshUserRecord | null,
): T | null {
  if (fresh === null) {
    return null;
  }

  if (fresh.isBlocked) {
    return null;
  }

  const updatedUser = {
    ...sessionUser,
    role: fresh.role,
    firstName: fresh.firstName,
    lastName: fresh.lastName,
  };

  if (
    Object.prototype.hasOwnProperty.call(sessionUser, "name") &&
    typeof (sessionUser as T & { name?: unknown }).name === "string"
  ) {
    (updatedUser as T & { name: string }).name = `${fresh.firstName} ${fresh.lastName}`;
  }

  return updatedUser as unknown as T;
}
