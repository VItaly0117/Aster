import { toCsv, type CsvColumn } from "./csv";

// CSV-експорт списку користувачів для адмінки (Епік 13). Екранування комірок (лапки, коми,
// формули =, +, -, @) робить toCsv; тут лише набір колонок і підписи українською.

export const USERS_EXPORT_PATH = "/api/admin/users/export";

export interface UserExportRow {
  email: string;
  firstName: string;
  lastName: string;
  role: "STUDENT" | "ADMIN";
  isBlocked: boolean;
  createdAt: Date;
}

const COLUMNS: CsvColumn[] = [
  { header: "Email", key: "email" },
  { header: "Ім'я", key: "firstName" },
  { header: "Прізвище", key: "lastName" },
  { header: "Роль", key: "role" },
  { header: "Статус", key: "status" },
  { header: "Зареєстровано", key: "createdAt" },
];

export function buildUsersCsv(users: UserExportRow[]): string {
  const rows = users.map((user) => ({
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role === "ADMIN" ? "Адміністратор" : "Студент",
    status: user.isBlocked ? "Заблокований" : "Активний",
    createdAt: user.createdAt,
  }));
  // BOM — щоб Excel відкрив кирилицю в UTF-8 без «кракозябр».
  return toCsv(COLUMNS, rows, { bom: true });
}

/** Адреса експорту з тими самими фільтрами, що й у списку /admin/users (сторінка не передається). */
export function buildUserExportHref(listHref: string): string {
  const queryStart = listHref.indexOf("?");
  if (queryStart === -1) {
    return USERS_EXPORT_PATH;
  }
  const query = new URLSearchParams(listHref.slice(queryStart + 1));
  query.delete("page");
  const queryString = query.toString();
  return queryString ? `${USERS_EXPORT_PATH}?${queryString}` : USERS_EXPORT_PATH;
}
