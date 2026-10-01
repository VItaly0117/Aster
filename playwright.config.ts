import "dotenv/config";
import { defineConfig, devices } from "@playwright/test";

// Браузерні E2E-тести (docs/10-test-plan.md). Запуск: `npm run test:e2e` — production-збірка
// (next build), потім next start на окремому порту проти реальної БД із DATABASE_URL.
// БД має бути окремою (назва містить "e2e" або "test") — див. e2e/global-setup.ts.

const PORT = Number(process.env.E2E_PORT ?? 3100);
const baseURL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  // Сценарії незалежні за даними, але один воркер робить прогін детермінованим і не впирається
  // в rate limit входу/реєстрації (PR #16), який рахується по IP.
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }], ["list"]] : [["list"]],
  outputDir: "test-results",
  globalSetup: "./e2e/global-setup.ts",
  use: {
    baseURL,
    locale: "uk-UA",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    // Один вхід на роль; далі сценарії беруть готовий storageState.
    { name: "setup", testMatch: /auth\.setup\.ts$/ },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      dependencies: ["setup"],
      testIgnore: /auth\.setup\.ts$/,
    },
  ],
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    url: `${baseURL}/login`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    // Без AUTH_URL серверний signOut() з next-auth вважає протокол https і видаляє cookie
    // __Secure-authjs.session-token замість authjs.session-token — вихід по http «мовчки» не працює.
    // Примусово ставимо адресу саме цього сервера (значення з .env могло вказувати інший порт).
    env: { AUTH_URL: baseURL },
  },
});
