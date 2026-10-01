import { describe, expect, it } from "vitest";
import { assertE2eDatabaseUrl, e2eDatabaseName } from "./e2e-database-guard";

// Тести — запобіжник E2E: браузерні тести перезаписують дані (seed, нові курси, блокування
// користувачів), тож вони мають працювати лише з окремою тестовою БД.

describe("e2eDatabaseName", () => {
  it("extracts the database name from a Postgres URL", () => {
    expect(e2eDatabaseName("postgresql://u:p@localhost:5432/prom_e2e?schema=public")).toBe("prom_e2e");
  });

  it("returns null for a missing or malformed URL", () => {
    expect(e2eDatabaseName(undefined)).toBeNull();
    expect(e2eDatabaseName("not a url")).toBeNull();
    expect(e2eDatabaseName("postgresql://u:p@localhost:5432/")).toBeNull();
  });
});

describe("assertE2eDatabaseUrl", () => {
  it("accepts databases whose name contains e2e or test (any case)", () => {
    for (const name of ["prom_e2e", "prometheus_test", "E2E", "ci-test-db"]) {
      expect(assertE2eDatabaseUrl(`postgresql://u:p@db:5432/${name}`)).toBe(name);
    }
  });

  it("refuses a development or production database with a clear message", () => {
    expect(() => assertE2eDatabaseUrl("postgresql://u:p@localhost:5432/prometheus_clone")).toThrow(
      /prometheus_clone.*e2e.*test/,
    );
  });

  it("refuses when DATABASE_URL is not set", () => {
    expect(() => assertE2eDatabaseUrl(undefined)).toThrow(/DATABASE_URL/);
  });

  it("checks the database name, not the host or user", () => {
    expect(() => assertE2eDatabaseUrl("postgresql://test:test@e2e-host:5432/prometheus")).toThrow();
  });
});
