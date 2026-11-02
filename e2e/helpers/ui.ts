import { expect, type Page } from "@playwright/test";

export async function loginViaForm(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.locator("main input[name=email]").fill(email);
  await page.locator("main input[name=password]").fill(password);
  await page.locator("main button[type=submit]").click();
  await page.waitForURL(/\/dashboard/);
}

/** Кнопка виходу в шапці сайту (у футері теж є посилання «Log In», тож шукаємо лише в header). */
export async function logoutViaHeader(page: Page) {
  await page.getByRole("banner").getByRole("button", { name: "Log out" }).click();
  // У шапці може бути кілька посилань «Log In» — достатньо першого.
  await expect(page.getByRole("banner").getByRole("link", { name: "Log In" }).first()).toBeVisible();
}
