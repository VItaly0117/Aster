import { expect, test as setup } from "@playwright/test";
import { ADMIN, ADMIN_STATE, STUDENT, STUDENT_STATE } from "./helpers/accounts";
import { loginViaForm } from "./helpers/ui";

// Один вхід через форму на кожну роль: вхід обмежений rate limit по IP (PR #16), тож сценарії
// не логіняться щоразу, а беруть збережений storageState.
for (const [role, account, statePath] of [
  ["admin", ADMIN, ADMIN_STATE],
  ["student", STUDENT, STUDENT_STATE],
] as const) {
  setup(`вхід: ${role}`, async ({ page }) => {
    await loginViaForm(page, account.email, account.password);
    await expect(page).toHaveURL(/\/dashboard/);
    await page.context().storageState({ path: statePath });
  });
}
