import { expect, test } from "@playwright/test";
import { createCourse } from "./helpers/db";

// 1. Гість бачить каталог, фільтрує його й відкриває сторінку курсу.
test("гість: каталог, пошук-фільтр, сторінка курсу", async ({ page }) => {
  const course = await createCourse();

  await page.goto("/catalog");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Find what moves you forward");

  await page.locator("input[name=search]").fill(course.title);
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page).toHaveURL(/search=/);
  const card = page.getByRole("link", { name: course.title });
  await expect(card).toHaveCount(1);

  await card.click();
  await expect(page).toHaveURL(new RegExp(`/courses/${course.id}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(course.title);
  await expect(page.getByRole("button", { name: "Enroll in course" }).or(page.getByRole("link", { name: /Enroll/ }))).toBeVisible();
});
