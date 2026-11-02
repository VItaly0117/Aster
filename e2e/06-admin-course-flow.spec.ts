import { expect, test } from "@playwright/test";
import { ADMIN_STATE, STUDENT_STATE } from "./helpers/accounts";
import { db, demoStudentId, uniqueSuffix } from "./helpers/db";

// 6. Адмін створює курс → модуль → урок → тест і публікує; студент записується й проходить його.
test("адмін створює й публікує курс, студент його проходить", async ({ browser }) => {
  const suffix = uniqueSuffix();
  const title = `Admin course ${suffix}`;

  const adminContext = await browser.newContext({ storageState: ADMIN_STATE });
  const admin = await adminContext.newPage();

  await admin.goto("/admin/courses/new");
  await admin.locator("main [name=title]").fill(title);
  await admin.locator("main [name=shortDescription]").fill("A course created by an E2E test.");
  await admin.locator("main [name=fullDescription]").fill("Full description of a course created through the admin panel.");
  await admin.locator("main button[type=submit]").click();
  await admin.waitForURL(/\/edit\?created=1/);
  const courseId = admin.url().split("/courses/")[1].split("/")[0];
  const content = `/admin/courses/${courseId}/content`;

  await admin.goto(content);
  await admin.locator("main form:has(button:text-is('Add module')) [name=title]").fill("Introduction");
  await admin.getByRole("button", { name: "Add module" }).click();
  await expect(admin.locator("main [role=status]", { hasText: "Introduction" })).toBeVisible();
  const moduleId = (await db.module.findFirstOrThrow({ where: { courseId } })).id;

  await admin.goto(`${content}/lessons/new?moduleId=${moduleId}`);
  await admin.locator("main [name=title]").fill("First lesson");
  await admin.locator("main [name=content]").fill("Text of the first lesson.");
  await admin.getByRole("button", { name: "Create lesson" }).click();
  await admin.waitForURL(/created=1/);
  const lessonId = admin.url().split("/lessons/")[1].split("?")[0];

  await admin.goto(`${content}/modules/${moduleId}/test`);
  await admin.locator("main [name=title]").fill("Introduction test");
  await admin.locator("main textarea[name=text]").fill("What is the capital of Ukraine?");
  await admin.locator("main [name='answer.0']").fill("Kyiv");
  await admin.locator("main [name='answer.1']").fill("Lviv");
  await admin.locator("main input[name=correct][value='0']").check();
  await admin.getByRole("button", { name: "Create test" }).click();
  await expect(admin.getByRole("button", { name: "Save question" })).toBeVisible();

  await admin.goto(`/admin/courses/${courseId}/edit`);
  await admin.getByRole("button", { name: "Publish" }).click();
  await expect(admin.getByRole("button", { name: "Unpublish" })).toBeVisible();
  await adminContext.close();

  const studentContext = await browser.newContext({ storageState: STUDENT_STATE });
  const student = await studentContext.newPage();
  await student.goto(`/courses/${courseId}`);
  await student.getByRole("button", { name: "Enroll in course" }).click();
  await expect.poll(async () => db.enrollment.count({ where: { courseId, userId: await demoStudentId() } })).toBe(1);

  await student.goto(`/courses/${courseId}/modules/${moduleId}/test`);
  await student.locator("main label").filter({ hasText: /^\s*Kyiv\s*$/ }).click();
  await student.getByRole("button", { name: "Finish test" }).click();
  await expect(student.getByRole("heading", { name: /Result: 1\/1 — 100%/ })).toBeVisible();

  await student.goto(`/courses/${courseId}/lessons/${lessonId}`);
  await student.getByRole("button", { name: "Complete lesson" }).click();
  await expect(student).toHaveURL(/\/dashboard/);
  await expect
    .poll(async () => (await db.enrollment.findFirstOrThrow({ where: { courseId, userId: await demoStudentId() } })).status)
    .toBe("COMPLETED");
  await studentContext.close();
});
