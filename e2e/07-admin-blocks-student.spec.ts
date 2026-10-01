import { expect, test } from "@playwright/test";
import { ADMIN_STATE, E2E_PASSWORD } from "./helpers/accounts";
import { createStudent } from "./helpers/db";
import { loginViaForm } from "./helpers/ui";

// 7. Адмін блокує студента — наступний запит студента завершує його сесію.
test("заблокований студент вилітає на /session-ended і /login", async ({ browser }) => {
  const victim = await createStudent();

  const studentContext = await browser.newContext();
  const student = await studentContext.newPage();
  await loginViaForm(student, victim.email, E2E_PASSWORD);

  const adminContext = await browser.newContext({ storageState: ADMIN_STATE });
  const admin = await adminContext.newPage();
  await admin.goto(`/admin/users?q=${encodeURIComponent(victim.email)}`);
  const row = admin.locator("tbody tr").filter({ hasText: victim.email });
  await row.getByRole("button", { name: "Заблокувати" }).click();
  await expect(row.locator("[role=status]")).toContainText("заблоковано");

  // Наступний запит зі старою JWT-cookie: гард звіряє блокування з БД → /session-ended → /login.
  const redirects: string[] = [];
  student.on("request", (request) => {
    if (request.isNavigationRequest()) redirects.push(new URL(request.url()).pathname);
  });
  await student.goto("/dashboard");
  await expect(student).toHaveURL(/\/login/);
  expect(redirects).toContain("/session-ended");

  // Cookie стерто: кабінет знову вимагає входу.
  await student.goto("/dashboard");
  await expect(student).toHaveURL(/\/login\?callbackUrl=%2Fdashboard/);
  await adminContext.close();
  await studentContext.close();
});
