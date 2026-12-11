import { expect, test } from "@playwright/test";

// Палітра пошуку (⌘K / Ctrl+K): відкривається з клавіатури, шукає курс, Enter веде на його сторінку.
test("палітра пошуку знаходить курс і відкриває його", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open search" }).waitFor();
  await page.keyboard.press("Control+k");

  const input = page.getByRole("combobox", { name: "Search courses and pages" });
  await expect(input).toBeFocused();
  await input.fill("python");
  const first = page.getByRole("listbox", { name: "Results" }).getByRole("option").first();
  await expect(first).toContainText("Python");
  await expect(first).toHaveAttribute("aria-selected", "true");

  await input.press("Enter");
  await expect(page).toHaveURL(/\/courses\//);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Python");

  // Esc закриває палітру й повертає фокус на кнопку-лупу.
  await page.getByRole("button", { name: "Open search" }).click();
  await expect(input).toBeVisible();
  await input.press("Escape");
  await expect(input).toBeHidden();
  await expect(page.getByRole("button", { name: "Open search" })).toBeFocused();
});
