import { expect, type Page } from "@playwright/test";

export async function loginViaForm(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.locator("main input[name=email]").fill(email);
  await page.locator("main input[name=password]").fill(password);
  await page.locator("main button[type=submit]").click();
  await page.waitForURL(/\/dashboard/);
}

/** Кнопка виходу в шапці сайту (у футері теж є посилання «Увійти», тож шукаємо лише в header). */
export async function logoutViaHeader(page: Page) {
  await page.locator("header").getByRole("button", { name: "Вийти" }).click();
  // У шапці два посилання «Увійти» (десктопне й у мобільному меню) — достатньо першого.
  await expect(page.locator("header").getByRole("link", { name: "Увійти" }).first()).toBeVisible();
}
