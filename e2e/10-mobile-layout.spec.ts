import { expect, test, type Page } from "@playwright/test";
import { STUDENT_STATE } from "./helpers/accounts";
import { createCourse, demoStudentId, enroll } from "./helpers/db";

// 10. Ширина 375 px (iPhone SE/mini): жодної горизонтальної прокрутки на ключових сторінках.
test.use({ viewport: { width: 375, height: 812 }, storageState: STUDENT_STATE });

async function expectNoHorizontalScroll(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth, `${path}: ширина документа ${scrollWidth}px > ${clientWidth}px`).toBeLessThanOrEqual(clientWidth);
}

test("головна, каталог, курс і урок без горизонтальної прокрутки", async ({ page }) => {
  const course = await createCourse();
  await enroll(await demoStudentId(), course.id);
  for (const path of ["/", "/catalog", `/courses/${course.id}`, `/courses/${course.id}/lessons/${course.lessonIds[0]}`]) {
    await expectNoHorizontalScroll(page, path);
  }
});
