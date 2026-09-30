export interface AdminUserRow {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "STUDENT" | "ADMIN";
  isBlocked: boolean;
}

export interface UserFilters {
  search?: string;
  role?: "STUDENT" | "ADMIN";
  blocked?: boolean;
}

function matchesSearch(user: AdminUserRow, query: string): boolean {
  const normalizedQuery = query.toLowerCase();
  const normalizedEmail = user.email.toLowerCase();
  const normalizedFullName = `${user.firstName} ${user.lastName}`.toLowerCase();

  return normalizedEmail.includes(normalizedQuery) || normalizedFullName.includes(normalizedQuery);
}

/** Filters user records matching all supplied search, role, and blocked criteria. */
export function filterUsers(users: AdminUserRow[], filters: UserFilters): AdminUserRow[] {
  const trimmedSearch = filters.search?.trim();

  return users.filter((user) => {
    if (filters.role !== undefined && user.role !== filters.role) {
      return false;
    }

    if (filters.blocked !== undefined && user.isBlocked !== filters.blocked) {
      return false;
    }

    if (trimmedSearch && !matchesSearch(user, trimmedSearch)) {
      return false;
    }

    return true;
  });
}

// --- Серверна частина списку користувачів адмінки (Епік 13) ---

type SearchParamValue = string | string[] | undefined;

export interface UserListParams {
  filters: UserFilters;
  page: number;
}

const USER_LIST_PATH = "/admin/users";

function firstValue(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Parse /admin/users GET params; unknown values are ignored rather than rejected. */
export function parseUserListParams(params: Record<string, SearchParamValue>): UserListParams {
  const filters: UserFilters = {};

  const search = firstValue(params.q)?.trim();
  if (search) {
    filters.search = search;
  }

  const role = firstValue(params.role);
  if (role === "STUDENT" || role === "ADMIN") {
    filters.role = role;
  }

  const status = firstValue(params.status);
  if (status === "blocked") {
    filters.blocked = true;
  } else if (status === "active") {
    filters.blocked = false;
  }

  const rawPage = Number(firstValue(params.page));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  return { filters, page };
}

type InsensitiveContains = { contains: string; mode: "insensitive" };

export type UserWhereCondition =
  | { role: "STUDENT" | "ADMIN" }
  | { isBlocked: boolean }
  | {
      OR: [
        { firstName: InsensitiveContains },
        { lastName: InsensitiveContains },
        { email: InsensitiveContains },
      ];
    };

/**
 * Prisma `where` for the same filters as filterUsers(). Ім'я та прізвище в БД — окремі поля,
 * тож пошуковий рядок ділимо на слова: кожне слово має знайтися в імені, прізвищі або email.
 * Так "Анна Коваль" знаходить Анну Коваль, як і filterUsers() у пам'яті.
 */
export function toUserWhereInput(filters: UserFilters): { AND?: UserWhereCondition[] } {
  const conditions: UserWhereCondition[] = [];
  if (filters.role !== undefined) {
    conditions.push({ role: filters.role });
  }
  if (filters.blocked !== undefined) {
    conditions.push({ isBlocked: filters.blocked });
  }

  const words = filters.search?.trim().split(/\s+/).filter(Boolean) ?? [];
  for (const word of words) {
    const contains: InsensitiveContains = { contains: word, mode: "insensitive" };
    conditions.push({ OR: [{ firstName: contains }, { lastName: contains }, { email: contains }] });
  }

  return conditions.length > 0 ? { AND: conditions } : {};
}

/** Link to /admin/users that keeps the active filters (pagination, filter reset links). */
export function buildUserListHref(filters: UserFilters, page: number): string {
  const query = new URLSearchParams();
  if (filters.search) {
    query.set("q", filters.search);
  }
  if (filters.role) {
    query.set("role", filters.role);
  }
  if (filters.blocked !== undefined) {
    query.set("status", filters.blocked ? "blocked" : "active");
  }
  if (page > 1) {
    query.set("page", String(page));
  }
  const queryString = query.toString();
  return queryString ? `${USER_LIST_PATH}?${queryString}` : USER_LIST_PATH;
}
