import { expect, test } from "@playwright/test";
import { STUDENT_STATE } from "./helpers/accounts";
import { createCourse, db, demoStudentId, enroll } from "./helpers/db";

test.use({ storageState: STUDENT_STATE });

// 5. Записаний студент залишає відгук — рейтинг курсу оновлюється.
test("відгук записаного студента оновлює рейтинг", async ({ page }) => {
  const course = await createCourse();
  await enroll(await demoStudentId(), course.id);

  await page.goto(`/courses/${course.id}`);
  await page.locator("select[name=rating]").selectOption("4");
  await page.locator("textarea[name=text]").fill("Корисний курс, усе зрозуміло.");
  await page.getByRole("button", { name: "Залишити відгук" }).click();

  // Рейтинг у БД — шкала 1..10 (оцінка ×2), на сторінці — "x.x / 5".
  await expect.poll(async () => (await db.course.findUniqueOrThrow({ where: { id: course.id } })).ratingCount).toBe(1);
  const updated = await db.course.findUniqueOrThrow({ where: { id: course.id } });
  expect(updated.ratingAvg).toBe(8);
  await page.reload();
  await expect(page.locator("main")).toContainText("4.0 / 5 (1 відгуків)");
  await expect(page.locator("main")).toContainText("Корисний курс, усе зрозуміло.");
});
