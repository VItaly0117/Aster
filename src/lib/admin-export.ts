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
  { header: "First name", key: "firstName" },
  { header: "Last name", key: "lastName" },
  { header: "Email", key: "email" },
  { header: "Role", key: "role" },
  { header: "Status", key: "status" },
  { header: "Registered", key: "createdAt" },
];

const CERTIFICATE_COLUMNS: CsvColumn[] = [
  { header: "Number", key: "number" },
  { header: "Student", key: "student" },
  { header: "Email", key: "email" },
  { header: "Course", key: "course" },
  { header: "Issued", key: "issuedAt" },
  { header: "Verification", key: "verifyUrl" },
];

export function usersToCsv(users: UserExportRow[]): string {
  return toCsv(
    USER_COLUMNS,
    users.map((user) => ({
      ...user,
      role: user.role === "ADMIN" ? "Administrator" : "Student",
      status: user.isBlocked ? "Blocked" : "Active",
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
