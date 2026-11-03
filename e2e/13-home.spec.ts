import { expect, test } from "@playwright/test";

// Головна за макетом дизайнерів (Figma «Aster · Home»): бренд, hero, форма пошуку курсу, картки з БД.
test("головна: бренд Aster, hero і картки курсів", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Aster/);
  await expect(page.getByRole("banner").getByRole("link", { name: "Aster, home" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Curiosity opens a world of possibility.");

  // Картки беруться з БД (сід): перша веде на сторінку курсу.
  const firstCourse = page.locator("article h3 a").first();
  await expect(firstCourse).toBeVisible();
  await firstCourse.click();
  await expect(page).toHaveURL(/\/courses\/[^/]+$/);
});

test("головна: «Find my course» передає фільтри в каталог", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Level").selectOption("BEGINNER");
  await page.getByLabel("Price").selectOption("free");
  await page.getByRole("button", { name: "Find my course" }).click();
  await expect(page).toHaveURL(/\/catalog\?.*level=BEGINNER/);
  await expect(page).toHaveURL(/type=free/);
});
