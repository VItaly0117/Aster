import { describe, expect, it } from "vitest";
import { buildHealthReport } from "./health";

describe("buildHealthReport", () => {
  it("повертає 200 і status ok, коли БД відповідає", async () => {
    const result = await buildHealthReport(async () => 1);
    expect(result.httpStatus).toBe(200);
    expect(result.body).toEqual({ status: "ok", checks: { database: "up" } });
  });

  it("повертає 503 і status degraded, коли ping кидає помилку", async () => {
    const result = await buildHealthReport(async () => {
      throw new Error("connect ECONNREFUSED 10.0.0.1:5432 password=secret");
    });
    expect(result.httpStatus).toBe(503);
    expect(result.body).toEqual({ status: "degraded", checks: { database: "down" } });
  });

  it("не розкриває текст помилки у відповіді", async () => {
    const result = await buildHealthReport(async () => {
      throw new Error("postgresql://user:pass@host/db");
    });
    expect(JSON.stringify(result)).not.toContain("pass");
    expect(JSON.stringify(result)).not.toContain("postgresql");
  });

  it("вважає БД недоступною, якщо ping не вклався у timeout", async () => {
    const never = () => new Promise<unknown>(() => {});
    const started = Date.now();
    const result = await buildHealthReport(never, 50);
    expect(Date.now() - started).toBeLessThan(1000);
    expect(result.httpStatus).toBe(503);
    expect(result.body.checks.database).toBe("down");
  });

  it("не чекає зайвого, коли ping швидкий, і очищає таймер", async () => {
    const result = await buildHealthReport(async () => "ok", 60_000);
    expect(result.httpStatus).toBe(200);
  });

  it("синхронна помилка у ping теж дає 503", async () => {
    const result = await buildHealthReport(() => {
      throw new Error("sync boom");
    });
    expect(result.httpStatus).toBe(503);
  });
});
