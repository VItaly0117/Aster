import { describe, expect, it } from "vitest";
import { buildUserExportHref, buildUsersCsv, type UserExportRow } from "./users-export";

const base: UserExportRow = {
  email: "olena@x.test",
  firstName: "Олена",
  lastName: "Коваль",
  role: "STUDENT",
  isBlocked: false,
  createdAt: new Date("2026-09-30T12:00:00.000Z"),
};

describe("buildUsersCsv", () => {
  it("починається з BOM і заголовка, далі рядок на користувача з українськими підписами", () => {
    const csv = buildUsersCsv([base, { ...base, email: "a@x.test", role: "ADMIN", isBlocked: true }]);
    expect(csv.startsWith("﻿Email,Ім'я,Прізвище,Роль,Статус,Зареєстровано\r\n")).toBe(true);
    const lines = csv.split("\r\n");
    expect(lines[1]).toBe("olena@x.test,Олена,Коваль,Студент,Активний,2026-09-30T12:00:00.000Z");
    expect(lines[2]).toBe("a@x.test,Олена,Коваль,Адміністратор,Заблокований,2026-09-30T12:00:00.000Z");
  });

  it("нейтралізує формули в імені користувача (CSV-ін'єкція)", () => {
    const csv = buildUsersCsv([{ ...base, firstName: '=HYPERLINK("http://evil.test","клік")', lastName: "+1" }]);
    const line = csv.split("\r\n")[1];
    expect(line).toContain("\"'=HYPERLINK(\"\"http://evil.test\"\",\"\"клік\"\")\"");
    expect(line).toContain(",'+1,");
  });

  it("порожній список дає лише заголовок", () => {
    expect(buildUsersCsv([])).toBe("﻿Email,Ім'я,Прізвище,Роль,Статус,Зареєстровано");
  });
});

describe("buildUserExportHref", () => {
  it("зберігає фільтри й відкидає номер сторінки", () => {
    expect(buildUserExportHref("/admin/users?q=ann&role=ADMIN&status=blocked&page=3")).toBe(
      "/api/admin/users/export?q=ann&role=ADMIN&status=blocked",
    );
  });

  it("без фільтрів повертає чисту адресу експорту", () => {
    expect(buildUserExportHref("/admin/users")).toBe("/api/admin/users/export");
    expect(buildUserExportHref("/admin/users?page=2")).toBe("/api/admin/users/export");
  });
});
