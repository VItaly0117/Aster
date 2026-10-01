import { expect, test } from "@playwright/test";
import { STUDENT_STATE } from "./helpers/accounts";

// 8. Права: гість і студент не потрапляють в адмін-панель.
const ADMIN_PATHS = ["/admin", "/admin/users", "/admin/courses", "/admin/courses/new"];

test("гість переадресовується на вхід із callbackUrl", async ({ page }) => {
  for (const path of ADMIN_PATHS) {
    await page.goto(path);
    await expect(page).toHaveURL(new RegExp(`/login\\?callbackUrl=${encodeURIComponent(path)}$`));
  }
});

test.describe("студент", () => {
  test.use({ storageState: STUDENT_STATE });

  test("отримує /dashboard?denied=1 і повідомлення про заборону", async ({ page }) => {
    for (const path of ADMIN_PATHS) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/dashboard\?denied=1$/);
    }
    // getByRole("alert") неоднозначний: Next додає власний route announcer з role=alert.
    await expect(page.locator("main [role=alert]")).toContainText("Доступ заборонено");
  });
});
