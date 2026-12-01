import { expect, test } from "@playwright/test";
import { STUDENT_STATE } from "./helpers/accounts";
import { completeLesson, createCourse, db, demoStudentId, enroll } from "./helpers/db";

test.use({ storageState: STUDENT_STATE });

// 5. Студент, що пройшов частину курсу, залишає відгук — рейтинг курсу оновлюється.
test("відгук студента з пройденим уроком оновлює рейтинг", async ({ page }) => {
  const course = await createCourse();
  const studentId = await demoStudentId();
  await enroll(studentId, course.id);
  await completeLesson(studentId, course.lessonIds[0]);

  await page.goto(`/courses/${course.id}`);
  await page.locator("select[name=rating]").selectOption("4");
  await page.locator("textarea[name=text]").fill("Useful course, everything is clear.");
  await page.getByRole("button", { name: "Leave a review" }).click();

  // Рейтинг у БД — шкала 1..10 (оцінка ×2), на сторінці — "x.x / 5".
  await expect.poll(async () => (await db.course.findUniqueOrThrow({ where: { id: course.id } })).ratingCount).toBe(1);
  const updated = await db.course.findUniqueOrThrow({ where: { id: course.id } });
  expect(updated.ratingAvg).toBe(8);
  await page.reload();
  await expect(page.locator("main")).toContainText("4.0 / 5 (1 review)");
  await expect(page.locator("main")).toContainText("Useful course, everything is clear.");
});

// ТЗ, розділ 16: відгук — лише «після завершення або проходження частини курсу».
test("записаний студент без пройдених уроків не може залишити відгук", async ({ page }) => {
  const course = await createCourse();
  await enroll(await demoStudentId(), course.id);

  await page.goto(`/courses/${course.id}`);
  await expect(page.locator("#reviews")).toContainText("You can leave a review after completing at least one lesson.");
  await expect(page.locator("select[name=rating]")).toHaveCount(0);
  await expect(page.locator("#reviews").getByRole("link", { name: "Start learning" })).toHaveAttribute(
    "href",
    `/courses/${course.id}/lessons/${course.lessonIds[0]}`,
  );
});
