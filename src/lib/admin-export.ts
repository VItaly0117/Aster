import { toCsv, type CsvColumn } from "./csv";
import { buildUserListHref, type UserFilters } from "./users";

// CSV-експорт адмін-панелі. Захист від формул (=HYPERLINK, +cmd …) і BOM для Excel — у csv.ts;
// тут лише колонки, підписи та заголовки відповіді. Route handlers — у src/app/api/admin/**.

export interface UserExportRow {
  firstName: string;
  lastName: string;
  email: string;
  role: "STUDENT" | "ADMIN";
  isBlocked: boolean;
  createdAt: Date;
}

export interface CertificateExportRow {
  certificateNumber: string;
  issuedAt: Date;
  user: { firstName: string; lastName: string; email: string };
  course: { title: string };
}

const USER_COLUMNS: CsvColumn[] = [
  { header: "Ім'я", key: "firstName" },
  { header: "Прізвище", key: "lastName" },
  { header: "Email", key: "email" },
  { header: "Роль", key: "role" },
  { header: "Статус", key: "status" },
  { header: "Зареєстровано", key: "createdAt" },
];

const CERTIFICATE_COLUMNS: CsvColumn[] = [
  { header: "Номер", key: "number" },
  { header: "Студент", key: "student" },
  { header: "Email", key: "email" },
  { header: "Курс", key: "course" },
  { header: "Видано", key: "issuedAt" },
  { header: "Перевірка", key: "verifyUrl" },
];

export function usersToCsv(users: UserExportRow[]): string {
  return toCsv(
    USER_COLUMNS,
    users.map((user) => ({
      ...user,
      role: user.role === "ADMIN" ? "Адміністратор" : "Студент",
      status: user.isBlocked ? "Заблокований" : "Активний",
    })),
    { bom: true },
  );
}

export function certificatesToCsv(certificates: CertificateExportRow[], baseUrl: string): string {
  const base = baseUrl.replace(/\/$/, "");
  return toCsv(
    CERTIFICATE_COLUMNS,
    certificates.map((certificate) => ({
      number: certificate.certificateNumber,
      student: `${certificate.user.firstName} ${certificate.user.lastName}`,
      email: certificate.user.email,
      course: certificate.course.title,
      issuedAt: certificate.issuedAt,
      verifyUrl: `${base}/certificates/${encodeURIComponent(certificate.certificateNumber)}`,
    })),
    { bom: true },
  );
}

export function csvAttachmentHeaders(name: string, now: Date): Record<string, string> {
  return {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="${name}-${now.toISOString().slice(0, 10)}.csv"`,
    // Персональні дані: не кешувати ні в браузері, ні на проміжних проксі.
    "Cache-Control": "no-store",
  };
}

/** Посилання на експорт із тими самими фільтрами, що й список /admin/users. */
export function buildUserExportHref(filters: UserFilters): string {
  const query = buildUserListHref(filters, 1).split("?")[1];
  return query ? `/api/admin/users/export?${query}` : "/api/admin/users/export";
}
