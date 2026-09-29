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
