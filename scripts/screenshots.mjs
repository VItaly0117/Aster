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

// next/image вантажить картинки лениво: на знімку на всю висоту обкладинки нижче першого екрана лишались порожніми.
async function loadAllImages(page) {
  await page.evaluate(async () => {
    const images = [...document.images];
    for (const image of images) image.loading = "eager";
    await Promise.all(
      images.map((image) =>
        image.complete
          ? null
          : new Promise((resolve) => {
              image.addEventListener("load", resolve, { once: true });
              image.addEventListener("error", resolve, { once: true });
            }),
      ),
    );
  });
}

async function capture(page, name, route, width) {
  await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" });
  await loadAllImages(page);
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
  await page.getByRole("button", { name: "Finish test" }).click();
  await page.getByRole("heading", { name: /Result:/ }).waitFor();
  await page.screenshot({
    path: path.join(outputDir, `test-result-${width}.jpg`),
    type: "jpeg",
    quality: 58,
    // Результат — фіксоване модальне вікно: знімаємо лише екран, на всю висоту сторінки воно «з'їжджає».
    fullPage: false,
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

      const guestContext = await browser.newContext({ viewport, locale: "en-US", reducedMotion: "reduce" });
      const guestPage = await guestContext.newPage();
      await capture(guestPage, "home", "/", width);
      await capture(guestPage, "catalog", "/catalog", width);
      await capture(guestPage, "course", courseRoute, width);
      await capture(guestPage, "blog", "/blog", width);
      await capture(guestPage, "about", "/about", width);
      await guestContext.close();

      // Темна тема головної: тема береться з prefers-color-scheme, коли вибір ще не збережено.
      const darkContext = await browser.newContext({ viewport, locale: "en-US", reducedMotion: "reduce", colorScheme: "dark" });
      const darkPage = await darkContext.newPage();
      await capture(darkPage, "home-dark", "/", width);
      await darkContext.close();

      const studentContext = await browser.newContext({ viewport, locale: "en-US", reducedMotion: "reduce" });
      const studentPage = await studentContext.newPage();
      await login(studentPage, accounts.student);
      await capture(studentPage, "lesson", lessonRoute, width);
      await capture(studentPage, "test", testRoute, width);
      await captureTestResult(studentPage, testRoute, width);
      await capture(studentPage, "certificate", certificateRoute, width);
      await capture(studentPage, "dashboard", "/dashboard", width);
      await studentContext.close();

      const adminContext = await browser.newContext({ viewport, locale: "en-US", reducedMotion: "reduce" });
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
