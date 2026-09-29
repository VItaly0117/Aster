import { describe, expect, it } from "vitest";
import { filterUsers, type AdminUserRow } from "./users";

// Тести — специфікація для Епіка 13 "Адмін-панель: користувачі" (docs/07-task-backlog.md).

const users: AdminUserRow[] = [
  { id: "u1", email: "anna@example.com", firstName: "Анна", lastName: "Коваль", role: "STUDENT", isBlocked: false },
  { id: "u2", email: "petro@example.com", firstName: "Петро", lastName: "Іваненко", role: "STUDENT", isBlocked: true },
  { id: "u3", email: "admin@prometheus-clone.local", firstName: "Admin", lastName: "Demo", role: "ADMIN", isBlocked: false },
  { id: "u4", email: "olena@example.com", firstName: "Олена", lastName: "Коваль", role: "STUDENT", isBlocked: false },
];

const ids = (list: AdminUserRow[]) => list.map((u) => u.id);

describe("filterUsers", () => {
  it("matches a surname case-insensitively", () => {
    expect(ids(filterUsers(users, { search: "КОВАЛЬ" }))).toEqual(["u1", "u4"]);
  });

  it("matches the full name 'firstName lastName'", () => {
    expect(ids(filterUsers(users, { search: "Анна Коваль" }))).toEqual(["u1"]);
  });

  it("matches by email substring", () => {
    expect(ids(filterUsers(users, { search: "example.com" }))).toEqual(["u1", "u2", "u4"]);
  });

  it("treats an empty or whitespace-only search as no filter", () => {
    expect(ids(filterUsers(users, { search: "   " }))).toEqual(["u1", "u2", "u3", "u4"]);
  });

  it("filters by role", () => {
    expect(ids(filterUsers(users, { role: "ADMIN" }))).toEqual(["u3"]);
  });

  it("filters blocked users", () => {
    expect(ids(filterUsers(users, { blocked: true }))).toEqual(["u2"]);
  });

  it("filters non-blocked users", () => {
    expect(ids(filterUsers(users, { blocked: false }))).toEqual(["u1", "u3", "u4"]);
  });

  it("combines filters with AND logic", () => {
    expect(
      ids(filterUsers(users, { search: "коваль", role: "STUDENT", blocked: false })),
    ).toEqual(["u1", "u4"]);
    expect(ids(filterUsers(users, { search: "коваль", blocked: true }))).toEqual([]);
  });

  it("returns everything for an empty filters object", () => {
    expect(ids(filterUsers(users, {}))).toEqual(["u1", "u2", "u3", "u4"]);
  });

  it("does not mutate the input array", () => {
    const copy = [...users];
    filterUsers(users, { role: "ADMIN" });
    expect(users).toEqual(copy);
  });
});
