import { describe, expect, it } from "vitest";
import { buildUserListHref, filterUsers, parseUserListParams, toUserWhereInput, type AdminUserRow } from "./users";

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

describe("parseUserListParams", () => {
  it("reads search, role, status and page from GET params", () => {
    expect(parseUserListParams({ q: "  коваль ", role: "ADMIN", status: "blocked", page: "3" })).toEqual({
      filters: { search: "коваль", role: "ADMIN", blocked: true },
      page: 3,
    });
  });

  it("maps status=active to not blocked", () => {
    expect(parseUserListParams({ status: "active" }).filters.blocked).toBe(false);
  });

  it("ignores unknown role/status values and bad page numbers instead of failing", () => {
    expect(parseUserListParams({ role: "ROOT", status: "weird", page: "-2" })).toEqual({ filters: {}, page: 1 });
    expect(parseUserListParams({ page: "abc" }).page).toBe(1);
  });

  it("uses the first value of a repeated parameter", () => {
    expect(parseUserListParams({ role: ["STUDENT", "ADMIN"] }).filters.role).toBe("STUDENT");
  });

  it("drops an empty search", () => {
    expect(parseUserListParams({ q: "   " }).filters).toEqual({});
  });
});

describe("toUserWhereInput", () => {
  it("returns an empty condition without filters", () => {
    expect(toUserWhereInput({})).toEqual({});
  });

  it("filters by role and blocked state", () => {
    expect(toUserWhereInput({ role: "STUDENT", blocked: true })).toEqual({
      AND: [{ role: "STUDENT" }, { isBlocked: true }],
    });
  });

  it("requires every search word to match first name, last name or email (case-insensitive)", () => {
    // "Анна Коваль" — як у filterUsers, пошук повного імені працює, хоча в БД це два поля.
    expect(toUserWhereInput({ search: "Анна  Коваль" })).toEqual({
      AND: [
        {
          OR: [
            { firstName: { contains: "Анна", mode: "insensitive" } },
            { lastName: { contains: "Анна", mode: "insensitive" } },
            { email: { contains: "Анна", mode: "insensitive" } },
          ],
        },
        {
          OR: [
            { firstName: { contains: "Коваль", mode: "insensitive" } },
            { lastName: { contains: "Коваль", mode: "insensitive" } },
            { email: { contains: "Коваль", mode: "insensitive" } },
          ],
        },
      ],
    });
  });
});

describe("buildUserListHref", () => {
  it("keeps the active filters and sets the page", () => {
    expect(buildUserListHref({ search: "коваль", role: "ADMIN", blocked: false }, 2)).toBe(
      "/admin/users?q=%D0%BA%D0%BE%D0%B2%D0%B0%D0%BB%D1%8C&role=ADMIN&status=active&page=2",
    );
  });

  it("omits page 1 and empty filters", () => {
    expect(buildUserListHref({}, 1)).toBe("/admin/users");
  });

  it("round-trips through parseUserListParams", () => {
    const filters = { search: "anna", role: "STUDENT" as const, blocked: true };
    const query = Object.fromEntries(new URL(buildUserListHref(filters, 4), "http://x").searchParams);
    expect(parseUserListParams(query)).toEqual({ filters, page: 4 });
  });
});
