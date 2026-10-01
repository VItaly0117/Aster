import { expect, test } from "@playwright/test";
import { ADMIN_STATE, STUDENT_STATE } from "./helpers/accounts";
import { db, demoStudentId, uniqueSuffix } from "./helpers/db";

// 6. Адмін створює курс → модуль → урок → тест і публікує; студент записується й проходить його.
test("адмін створює й публікує курс, студент його проходить", async ({ browser }) => {
  const suffix = uniqueSuffix();
  const title = `Адмінський курс ${suffix}`;

  const adminContext = await browser.newContext({ storageState: ADMIN_STATE });
  const admin = await adminContext.newPage();

  await admin.goto("/admin/courses/new");
  await admin.locator("main [name=title]").fill(title);
  await admin.locator("main [name=shortDescription]").fill("Курс, створений E2E-тестом.");
  await admin.locator("main [name=fullDescription]").fill("Повний опис курсу, створеного через адмін-панель.");
  await admin.locator("main button[type=submit]").click();
  await admin.waitForURL(/\/edit\?created=1/);
  const courseId = admin.url().split("/courses/")[1].split("/")[0];
  const content = `/admin/courses/${courseId}/content`;

  await admin.goto(content);
  await admin.locator("main form:has(button:text-is('Додати модуль')) [name=title]").fill("Вступ");
  await admin.getByRole("button", { name: "Додати модуль" }).click();
  await expect(admin.locator("main [role=status]", { hasText: "Вступ" })).toBeVisible();
  const moduleId = (await db.module.findFirstOrThrow({ where: { courseId } })).id;

  await admin.goto(`${content}/lessons/new?moduleId=${moduleId}`);
  await admin.locator("main [name=title]").fill("Перший урок");
  await admin.locator("main [name=content]").fill("Текст першого уроку.");
  await admin.getByRole("button", { name: "Створити урок" }).click();
  await admin.waitForURL(/created=1/);
  const lessonId = admin.url().split("/lessons/")[1].split("?")[0];

  await admin.goto(`${content}/modules/${moduleId}/test`);
  await admin.locator("main [name=title]").fill("Тест вступу");
  await admin.locator("main textarea[name=text]").fill("Столиця України?");
  await admin.locator("main [name='answer.0']").fill("Київ");
  await admin.locator("main [name='answer.1']").fill("Львів");
  await admin.locator("main input[name=correct][value='0']").check();
  await admin.getByRole("button", { name: "Створити тест" }).click();
  await expect(admin.getByRole("button", { name: "Зберегти питання" })).toBeVisible();

  await admin.goto(`/admin/courses/${courseId}/edit`);
  await admin.getByRole("button", { name: "Опублікувати" }).click();
  await expect(admin.getByRole("button", { name: "Зняти з публікації" })).toBeVisible();
  await adminContext.close();

  const studentContext = await browser.newContext({ storageState: STUDENT_STATE });
  const student = await studentContext.newPage();
  await student.goto(`/courses/${courseId}`);
  await student.getByRole("button", { name: "Записатися на курс" }).click();
  await expect.poll(async () => db.enrollment.count({ where: { courseId, userId: await demoStudentId() } })).toBe(1);

  await student.goto(`/courses/${courseId}/modules/${moduleId}/test`);
  await student.locator("main label").filter({ hasText: /^\s*Київ\s*$/ }).click();
  await student.getByRole("button", { name: "Завершити тест" }).click();
  await expect(student.getByRole("heading", { name: /Результат: 1\/1 — 100%/ })).toBeVisible();

  await student.goto(`/courses/${courseId}/lessons/${lessonId}`);
  await student.getByRole("button", { name: "Завершити урок" }).click();
  await expect(student).toHaveURL(/\/dashboard/);
  await expect
    .poll(async () => (await db.enrollment.findFirstOrThrow({ where: { courseId, userId: await demoStudentId() } })).status)
    .toBe("COMPLETED");
  await studentContext.close();
});
