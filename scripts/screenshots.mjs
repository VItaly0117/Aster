import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const baseUrl = process.env.SCREENSHOT_BASE_URL ?? "http://127.0.0.1:3000";
const outputDir = path.resolve(process.cwd(), "docs/screenshots/app");
const prisma = new PrismaClient();

const accounts = {
  student: { email: "student@prometheus-clone.local", password: "Student123!" },
  admin: { email: "admin@prometheus-clone.local", password: "Admin123!" },
};

async function login(page, account) {
  await page.goto(`${baseUrl}/login`);
  await page.locator('input[name="email"]').fill(account.email);
  await page.locator('input[name="password"]').fill(account.password);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/\/dashboard/);
}

async function capture(page, name, route, width) {
  await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" });
  await page.screenshot({
    path: path.join(outputDir, `${name}-${width}.jpg`),
    type: "jpeg",
    quality: name === "home" ? 20 : 58,
    fullPage: true,
  });
}

async function captureTestResult(page, testRoute, width) {
  await page.goto(`${baseUrl}${testRoute}`, { waitUntil: "networkidle" });
  for (const fieldset of await page.locator("fieldset").all()) {
    await fieldset.locator('input[type="radio"], input[type="checkbox"]').first().check();
  }
  await page.getByRole("button", { name: "Завершити тест" }).click();
  await page.getByText(/Результат:/).waitFor();
  await page.screenshot({
    path: path.join(outputDir, `test-result-${width}.jpg`),
    type: "jpeg",
    quality: 58,
    fullPage: true,
  });
}

async function main() {
  await mkdir(outputDir, { recursive: true });

  const student = await prisma.user.findUniqueOrThrow({
    where: { email: accounts.student.email },
    select: { id: true },
  });
  const course = await prisma.course.findUniqueOrThrow({
    where: { id: "demo-course-python" },
    select: {
      id: true,
      modules: {
        orderBy: { orderIndex: "asc" },
        take: 1,
        select: {
          id: true,
          lessons: { orderBy: { orderIndex: "asc" }, take: 1, select: { id: true } },
        },
      },
    },
  });
  const certificate = await prisma.certificate.findFirstOrThrow({
    where: { userId: student.id, courseId: course.id },
    select: { certificateNumber: true },
  });
  const firstModule = course.modules[0];
  const lesson = firstModule?.lessons[0];
  if (!firstModule || !lesson) throw new Error("Seed-курс не містить модуля або уроку.");

  const courseRoute = `/courses/${course.id}`;
  const lessonRoute = `${courseRoute}/lessons/${lesson.id}`;
  const testRoute = `${courseRoute}/modules/${firstModule.id}/test`;
  const certificateRoute = `/certificates/${encodeURIComponent(certificate.certificateNumber)}`;

  const browser = await chromium.launch({
    executablePath: process.env.SCREENSHOT_BROWSER_PATH || undefined,
  });
  try {
    for (const width of [1440, 375]) {
      const viewport = { width, height: width === 375 ? 812 : 900 };

      const guestContext = await browser.newContext({ viewport, locale: "uk-UA" });
      const guestPage = await guestContext.newPage();
      await guestPage.emulateMedia({ reducedMotion: "reduce" });
      await capture(guestPage, "home", "/", width);
      await capture(guestPage, "catalog", "/catalog", width);
      await capture(guestPage, "course", courseRoute, width);
      await capture(guestPage, "blog", "/blog", width);
      await guestContext.close();

      const studentContext = await browser.newContext({ viewport, locale: "uk-UA" });
      const studentPage = await studentContext.newPage();
      await login(studentPage, accounts.student);
      await capture(studentPage, "lesson", lessonRoute, width);
      await capture(studentPage, "test", testRoute, width);
      await captureTestResult(studentPage, testRoute, width);
      await capture(studentPage, "certificate", certificateRoute, width);
      await capture(studentPage, "dashboard", "/dashboard", width);
      await studentContext.close();

      const adminContext = await browser.newContext({ viewport, locale: "uk-UA" });
      const adminPage = await adminContext.newPage();
      await login(adminPage, accounts.admin);
      await capture(adminPage, "admin-dashboard", "/admin", width);
      await capture(adminPage, "admin-users", "/admin/users", width);
      await capture(adminPage, "admin-courses", "/admin/courses", width);
      await adminContext.close();
    }
  } finally {
    await browser.close();
    await prisma.$disconnect();
  }
}

main().catch(async error => {
  console.error(error);
  await prisma.$disconnect();
  process.exitCode = 1;
});
