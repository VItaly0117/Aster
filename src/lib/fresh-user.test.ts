import { describe, expect, it } from "vitest";
import { applyFreshUser, type FreshUserRecord } from "./fresh-user";

// Тести — специфікація для захисту від "застарілої" сесії (Епік 13, docs/07-task-backlog.md).
// Роль і блокування живуть у JWT до 30 днів, тому гард сторінок/API звіряє їх зі свіжим
// записом користувача з БД: заблокований або видалений — це вихід із системи, а
// понижений адмін одразу втрачає доступ.

const sessionUser = {
  id: "u1",
  email: "student@example.com",
  name: "Старе Імʼя",
  role: "STUDENT" as const,
  firstName: "Старе",
  lastName: "Імʼя",
};

const activeRecord: FreshUserRecord = {
  role: "STUDENT",
  isBlocked: false,
  firstName: "Нове",
  lastName: "Прізвище",
};

describe("applyFreshUser", () => {
  it("returns null when the user no longer exists in the database", () => {
    expect(applyFreshUser(sessionUser, null)).toBeNull();
  });

  it("returns null for a blocked user", () => {
    expect(applyFreshUser(sessionUser, { ...activeRecord, isBlocked: true })).toBeNull();
  });

  it("returns null for a blocked admin too", () => {
    const adminSession = { ...sessionUser, role: "ADMIN" as const };
    expect(applyFreshUser(adminSession, { ...activeRecord, role: "ADMIN", isBlocked: true })).toBeNull();
  });

  it("takes role and names from the database record and keeps the other session fields", () => {
    const result = applyFreshUser(sessionUser, activeRecord);
    expect(result).toEqual({
      id: "u1",
      email: "student@example.com",
      name: "Нове Прізвище",
      role: "STUDENT",
      firstName: "Нове",
      lastName: "Прізвище",
    });
  });

  it("promotes a student who was made an admin after signing in", () => {
    const result = applyFreshUser(sessionUser, { ...activeRecord, role: "ADMIN" });
    expect(result?.role).toBe("ADMIN");
  });

  it("demotes an admin whose role was removed after signing in", () => {
    const adminSession = { ...sessionUser, role: "ADMIN" as const };
    const result = applyFreshUser(adminSession, { ...activeRecord, role: "STUDENT" });
    expect(result?.role).toBe("STUDENT");
  });

  it("does not add a name property when the session user has none", () => {
    const withoutName = {
      id: sessionUser.id,
      email: sessionUser.email,
      role: sessionUser.role,
      firstName: sessionUser.firstName,
      lastName: sessionUser.lastName,
    };
    const result = applyFreshUser(withoutName, activeRecord);
    expect(result).not.toHaveProperty("name");
    expect(result?.firstName).toBe("Нове");
  });

  it("returns a new object and does not mutate the session user", () => {
    const copy = { ...sessionUser };
    const result = applyFreshUser(sessionUser, activeRecord);
    expect(result).not.toBe(sessionUser);
    expect(sessionUser).toEqual(copy);
  });
});
