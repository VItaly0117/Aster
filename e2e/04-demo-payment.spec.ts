import { expect, test } from "@playwright/test";
import { STUDENT_STATE } from "./helpers/accounts";
import { createCourse, db, demoStudentId } from "./helpers/db";

test.use({ storageState: STUDENT_STATE });

// 4. Платний курс: запис лише через навчальну демо-оплату.
test("демо-оплата платного курсу відкриває доступ", async ({ page }) => {
  const course = await createCourse({ price: 499 });

  await page.goto(`/courses/${course.id}`);
  await page.getByRole("link", { name: /demo payment/ }).click();
  await expect(page).toHaveURL(new RegExp(`/courses/${course.id}/payment`));
  await page.getByRole("button", { name: "Pay (demo)" }).click();
  await expect(page.getByRole("heading", { name: "Demo payment successful" })).toBeVisible();

  const enrollment = await db.enrollment.findFirstOrThrow({ where: { courseId: course.id, userId: await demoStudentId() } });
  expect(enrollment.paymentStatus).toBe("DEMO_PAID");

  await page.goto(`/courses/${course.id}/lessons/${course.lessonIds[0]}`);
  await expect(page.getByRole("button", { name: "Complete lesson" })).toBeVisible();
});
