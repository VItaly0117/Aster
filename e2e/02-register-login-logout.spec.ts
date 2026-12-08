import { expect, test } from "@playwright/test";
import { E2E_PASSWORD } from "./helpers/accounts";
import { uniqueSuffix } from "./helpers/db";
import { loginViaForm, logoutViaHeader, openAccountMenu } from "./helpers/ui";

// 2. Реєстрація нового студента → кабінет → вихід → вхід → вихід.
// Одна реєстрація й один вхід за прогін — у межах rate limit (PR #16).
test("реєстрація, вхід і вихід нового студента", async ({ page }) => {
  const suffix = uniqueSuffix();
  const email = `e2e-reg-${suffix}@example.com`;

  await page.goto("/register");
  await page.locator("main input[name=firstName]").fill("Olena");
  await page.locator("main input[name=lastName]").fill(`Tester${suffix}`);
  await page.locator("main input[name=email]").fill(email);
  await page.locator("main input[name=password]").fill(E2E_PASSWORD);
  await page.locator("main input[name=confirmPassword]").fill(E2E_PASSWORD);
  await page.locator("main button[type=submit]").click();

  await expect(page).toHaveURL(/\/dashboard/);
  await openAccountMenu(page);
  await expect(page.getByRole("banner")).toContainText("Olena");

  await logoutViaHeader(page);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fdashboard/);

  await loginViaForm(page, email, E2E_PASSWORD);
  await openAccountMenu(page);
  await expect(page.getByRole("banner")).toContainText("Olena");
  await logoutViaHeader(page);
});
