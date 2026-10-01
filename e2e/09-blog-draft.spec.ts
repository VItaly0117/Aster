import { expect, test } from "@playwright/test";
import { ADMIN_STATE, STUDENT_STATE } from "./helpers/accounts";
import { db, uniqueSuffix } from "./helpers/db";

// 9. Чернетка блогу видна лише адміну; після публікації — усім.
test("чернетка блогу видна тільки адміну", async ({ browser }) => {
  const title = `E2E чернетка ${uniqueSuffix()}`;

  const adminContext = await browser.newContext({ storageState: ADMIN_STATE });
  const admin = await adminContext.newPage();
  await admin.goto("/admin/blog/new");
  await admin.locator("main [name=title]").fill(title);
  await admin.locator("main [name=body]").fill("Текст статті, яку ще не опубліковано.");
  await admin.getByRole("button", { name: "Зберегти" }).click();
  await expect.poll(async () => db.blogPost.count({ where: { title } })).toBe(1);
  const post = await db.blogPost.findFirstOrThrow({ where: { title } });
  expect(post.isPublished).toBe(false);
  await admin.goto("/admin/blog");
  await expect(admin.locator("main")).toContainText(title);

  // Гість і студент: немає у списку, пряме посилання — 404.
  for (const state of [undefined, STUDENT_STATE]) {
    const context = await browser.newContext(state ? { storageState: state } : {});
    const page = await context.newPage();
    await page.goto("/blog");
    await expect(page.locator("main")).not.toContainText(title);
    const response = await page.goto(`/blog/draft--${post.id}`);
    expect(response?.status()).toBe(404);
    await context.close();
  }

  // Публікація — стаття з'являється для всіх.
  await admin.goto("/admin/blog");
  await admin.locator("article, li, div").filter({ hasText: title }).getByRole("button", { name: "Опублікувати" }).first().click();
  await expect.poll(async () => (await db.blogPost.findUniqueOrThrow({ where: { id: post.id } })).isPublished).toBe(true);
  const guestContext = await browser.newContext();
  const guest = await guestContext.newPage();
  const response = await guest.goto(`/blog/draft--${post.id}`);
  expect(response?.status()).toBe(200);
  await expect(guest.getByRole("heading", { level: 1 })).toHaveText(title);
  await guestContext.close();
  await adminContext.close();
});
