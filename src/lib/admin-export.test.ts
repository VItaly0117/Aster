import { describe, expect, it } from "vitest";
import {
  buildUserExportHref,
  certificatesToCsv,
  csvAttachmentHeaders,
  usersToCsv,
} from "./admin-export";

// CSV-експорт адмін-панелі: користувачі (з поточними фільтрами) і видані сертифікати.

const user = {
  firstName: "Іван",
  lastName: "Петренко",
  email: "ivan@example.com",
  role: "STUDENT" as const,
  isBlocked: false,
  createdAt: new Date("2026-09-30T10:00:00.000Z"),
};

describe("usersToCsv", () => {
  it("starts with a UTF-8 BOM for Excel and uses English headers", () => {
    const csv = usersToCsv([user]);
    expect(csv.startsWith("﻿")).toBe(true);
    expect(csv.slice(1).split("\r\n")).toEqual([
      "First name,Last name,Email,Role,Status,Registered",
      "Іван,Петренко,ivan@example.com,Student,Active,2026-09-30T10:00:00.000Z",
    ]);
  });

  it("neutralises spreadsheet formulas such as =HYPERLINK(...) in user-controlled fields", () => {
    const csv = usersToCsv([
      { ...user, firstName: '=HYPERLINK("http://evil.example","Натисніть")', lastName: "+cmd", role: "ADMIN", isBlocked: true },
    ]);
    const row = csv.split("\r\n")[1];
    expect(row).toBe(
      `"'=HYPERLINK(""http://evil.example"",""Натисніть"")",'+cmd,ivan@example.com,Administrator,Blocked,2026-09-30T10:00:00.000Z`,
    );
  });
});

describe("certificatesToCsv", () => {
  it("lists number, student, course, date and the public verification link", () => {
    const csv = certificatesToCsv(
      [
        {
          certificateNumber: "PROM-20260930-000001",
          issuedAt: new Date("2026-09-30T12:00:00.000Z"),
          user: { firstName: "Іван", lastName: "Петренко", email: "ivan@example.com" },
          course: { title: "Python, основи" },
        },
      ],
      "https://prom.example/",
    );
    expect(csv.slice(1).split("\r\n")).toEqual([
      "Number,Student,Email,Course,Issued,Verification",
      'PROM-20260930-000001,Іван Петренко,ivan@example.com,"Python, основи",2026-09-30T12:00:00.000Z,https://prom.example/certificates/PROM-20260930-000001',
    ]);
  });
});

describe("csvAttachmentHeaders", () => {
  it("makes the browser download a dated CSV file and forbids caching", () => {
    expect(csvAttachmentHeaders("users", new Date("2026-10-01T23:30:00.000Z"))).toEqual({
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="users-2026-10-01.csv"',
      "Cache-Control": "no-store",
    });
  });
});

describe("buildUserExportHref", () => {
  it("passes the active /admin/users filters to the export route", () => {
    expect(buildUserExportHref({ search: "ivan", role: "STUDENT", blocked: true })).toBe(
      "/api/admin/users/export?q=ivan&role=STUDENT&status=blocked",
    );
    expect(buildUserExportHref({})).toBe("/api/admin/users/export");
  });
});
