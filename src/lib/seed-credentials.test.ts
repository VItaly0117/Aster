import { describe, expect, it } from "vitest";
import { resolveSeedCredentials } from "./seed-credentials";

const LOCAL = "postgresql://prometheus:prometheus@localhost:5432/prometheus_clone?schema=public";
const REMOTE = "postgresql://user:pw@ep-cool-123.eu-central-1.aws.neon.tech/neondb?sslmode=require";
const STRONG = "Tr0ub4dor&3-long-enough";

describe("resolveSeedCredentials: локальна база", () => {
  it("без змінних повертає демо-паролі з README", () => {
    expect(resolveSeedCredentials({ DATABASE_URL: LOCAL })).toEqual({
      ok: true,
      admin: "Admin123!",
      student: "Student123!",
      adminIsDefault: true,
    });
  });

  it("localhost, 127.0.0.1 і [::1] вважаються локальними", () => {
    for (const host of ["localhost", "127.0.0.1", "[::1]"]) {
      const url = `postgresql://u:p@${host}:5439/db`;
      expect(resolveSeedCredentials({ DATABASE_URL: url })).toMatchObject({ ok: true, adminIsDefault: true });
    }
  });

  it("приймає свій пароль адміна й студента (мінімум 8 символів)", () => {
    expect(
      resolveSeedCredentials({ DATABASE_URL: LOCAL, SEED_ADMIN_PASSWORD: "Secret-123", SEED_STUDENT_PASSWORD: "Student-456" }),
    ).toEqual({ ok: true, admin: "Secret-123", student: "Student-456", adminIsDefault: false });
  });

  it("ігнорує порожній SEED_ADMIN_PASSWORD (повертає демо-пароль)", () => {
    expect(resolveSeedCredentials({ DATABASE_URL: LOCAL, SEED_ADMIN_PASSWORD: "   " })).toMatchObject({ ok: true, adminIsDefault: true });
  });

  it("надто короткий власний пароль локально відхиляється", () => {
    expect(resolveSeedCredentials({ DATABASE_URL: LOCAL, SEED_ADMIN_PASSWORD: "short" })).toMatchObject({
      ok: false,
      error: "admin_password_weak",
    });
  });
});

describe("resolveSeedCredentials: віддалена база (Neon, Supabase тощо)", () => {
  it("без SEED_ADMIN_PASSWORD сид відмовляється, щоб не створити публічного адміна з відомим паролем", () => {
    const result = resolveSeedCredentials({ DATABASE_URL: REMOTE });
    expect(result).toMatchObject({ ok: false, error: "admin_password_required" });
    expect(result.ok === false && result.message).toMatch(/SEED_ADMIN_PASSWORD/);
  });

  it("відхиляє демо-пароль і слабкий пароль (менше 12 символів)", () => {
    expect(resolveSeedCredentials({ DATABASE_URL: REMOTE, SEED_ADMIN_PASSWORD: "Admin123!" })).toMatchObject({ ok: false, error: "admin_password_weak" });
    expect(resolveSeedCredentials({ DATABASE_URL: REMOTE, SEED_ADMIN_PASSWORD: "Short-1234" })).toMatchObject({ ok: false, error: "admin_password_weak" });
  });

  it("приймає сильний пароль; студент за замовчуванням демо (публічний акаунт)", () => {
    expect(resolveSeedCredentials({ DATABASE_URL: REMOTE, SEED_ADMIN_PASSWORD: STRONG })).toEqual({
      ok: true,
      admin: STRONG,
      student: "Student123!",
      adminIsDefault: false,
    });
  });

  it("власний пароль студента теж приймається", () => {
    expect(resolveSeedCredentials({ DATABASE_URL: REMOTE, SEED_ADMIN_PASSWORD: STRONG, SEED_STUDENT_PASSWORD: "Another-Pass-9" })).toMatchObject({
      ok: true,
      student: "Another-Pass-9",
    });
  });

  it("відсутній або некоректний DATABASE_URL вважається віддаленим (безпечний варіант)", () => {
    expect(resolveSeedCredentials({})).toMatchObject({ ok: false, error: "admin_password_required" });
    expect(resolveSeedCredentials({ DATABASE_URL: "not a url" })).toMatchObject({ ok: false, error: "admin_password_required" });
  });

  it("хост, що лише містить localhost у назві, не вважається локальним", () => {
    expect(resolveSeedCredentials({ DATABASE_URL: "postgresql://u:p@localhost.evil.example/db" })).toMatchObject({ ok: false, error: "admin_password_required" });
  });
});
