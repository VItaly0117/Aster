import { expect, test } from "@playwright/test";
import { STUDENT_STATE } from "./helpers/accounts";
import { createCourse, db, demoStudentId } from "./helpers/db";

test.use({ storageState: STUDENT_STATE });

// 3. Запис на безкоштовний курс → тест модуля → усі уроки → сертифікат → публічна перевірка.
test("студент проходить безкоштовний курс і отримує сертифікат", async ({ page, browser }) => {
  const course = await createCourse({ lessons: 2 });

  await page.goto(`/courses/${course.id}`);
  await page.getByRole("button", { name: "Enroll in course" }).click();
  await expect.poll(async () => db.enrollment.count({ where: { courseId: course.id, userId: await demoStudentId() } })).toBe(1);

  // Тест модуля: правильні відповіді на обидва питання.
  await page.goto(`/courses/${course.id}/modules/${course.moduleId}/test`);
  for (const answer of course.correctAnswers) {
    await page.locator("main label").filter({ hasText: new RegExp(`^\\s*${answer}\\s*$`) }).click();
  }
  await page.getByRole("button", { name: "Finish test" }).click();
  await expect(page.getByRole("heading", { name: /Result: 2\/2 — 100%/ })).toBeVisible();

  // Уроки по черзі: «Завершити урок» веде на наступний, після останнього — у кабінет.
  await page.goto(`/courses/${course.id}/lessons/${course.lessonIds[0]}`);
  await page.getByRole("button", { name: "Complete lesson" }).click();
  await expect(page).toHaveURL(new RegExp(`/lessons/${course.lessonIds[1]}`));
  await page.getByRole("button", { name: "Complete lesson" }).click();
  await expect(page).toHaveURL(/\/dashboard\?certificate=/);
  // Кабінет відкривається з врученням сертифіката; після закриття параметр зникає.
  const ceremony = page.getByRole("dialog", { name: "You did it! Here is your certificate." });
  await expect(ceremony).toContainText(course.title);
  await ceremony.getByRole("button", { name: "Back to dashboard" }).click();
  await expect(ceremony).toBeHidden();
  await expect(page).toHaveURL(/\/dashboard$/);

  const certificate = await db.certificate.findFirstOrThrow({
    where: { courseId: course.id, userId: await demoStudentId() },
  });
  const enrollment = await db.enrollment.findFirstOrThrow({ where: { courseId: course.id, userId: await demoStudentId() } });
  expect(enrollment.status).toBe("COMPLETED");

  // Публічна сторінка сертифіката відкривається без входу.
  const guest = await browser.newContext();
  const guestPage = await guest.newPage();
  await guestPage.goto(`/certificates/${certificate.certificateNumber}`);
  await expect(guestPage.locator("main")).toContainText("This certificate confirms that");
  await expect(guestPage.locator("main")).toContainText(course.title);
  await expect(guestPage.locator("main")).toContainText(certificate.certificateNumber);
  await guest.close();
});
