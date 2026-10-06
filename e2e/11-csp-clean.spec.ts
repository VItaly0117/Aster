import { expect, test } from "@playwright/test";

// Регресія CSP (src/lib/security-headers.ts): на сторінках не має бути порушень політики безпеки.
// Раніше zod пробував eval на сторінках із формами, і браузер писав «Refused to evaluate a string as JavaScript».
// Заголовки з CSP віддає лише production-збірка, а e2e саме її й запускає.

const PAGES = ["/", "/catalog", "/login", "/register", "/forgot-password", "/blog", "/courses/demo-course-python"];

test("сторінки не порушують Content Security Policy", async ({ page }) => {
  const violations: string[] = [];
  page.on("console", (message) => {
    if (/content security policy|refused to (evaluate|execute|load|apply)/i.test(message.text())) {
      violations.push(`${page.url()}: ${message.text().slice(0, 200)}`);
    }
  });
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      console.error(`Content Security Policy violation: ${event.violatedDirective} ${event.blockedURI}`);
    });
  });

  for (const path of PAGES) {
    await page.goto(path, { waitUntil: "networkidle" });
    // Форми валідуються на клієнті при відправці: перший розбір схеми й запускав пробу eval.
    if (path === "/login" || path === "/register") {
      await page.locator('button[type="submit"]').click();
      await page.waitForTimeout(300);
    }
  }
  expect(violations, violations.join("\n")).toEqual([]);
});
