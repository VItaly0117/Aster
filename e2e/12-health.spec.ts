import { expect, test } from "@playwright/test";

// Ендпоїнт для перевірки деплою: публічний, без кешу, без витоку деталей.
test("GET /api/health повертає 200 і стан БД без кешування", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(await response.json()).toEqual({ status: "ok", checks: { database: "up" } });
});
