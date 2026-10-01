"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { validateBlogPost } from "@/lib/blog-validation";
import { normalizeUserText } from "@/lib/text-normalize";

async function checkAdmin(id: string) {
  const admin = await prisma.user.findUnique({ where: { id }, select: { role: true, isBlocked: true } });
  if (!admin || admin.role !== "ADMIN" || admin.isBlocked) throw new Error("Доступ заборонено");
}

export async function savePost(form: FormData) {
  const user = await requireAdmin();
  const id = form.get("id"), title = form.get("title"), body = form.get("body"), category = form.get("category");
  if (typeof title !== "string" || typeof body !== "string" || typeof category !== "string" || typeof id !== "string") redirect("/admin/blog?error=invalid");
  const result = validateBlogPost({
    title: normalizeUserText(title),
    body: normalizeUserText(body, { multiline: true }),
    category: normalizeUserText(category),
  });
  if (!result.ok) redirect(`/admin/blog${id ? `/${encodeURIComponent(id)}` : "/new"}?error=invalid`);
  try {
    await checkAdmin(user.id);
    if (id) await prisma.blogPost.update({ where: { id }, data: result.value });
    else await prisma.blogPost.create({ data: result.value });
  } catch { redirect("/admin/blog?error=save"); }
  revalidatePath("/blog", "layout");
  redirect("/admin/blog?success=saved");
}

export async function changePublication(form: FormData) {
  const user = await requireAdmin();
  const id = form.get("id"), mode = form.get("mode");
  if (typeof id !== "string" || !id || (mode !== "publish" && mode !== "unpublish")) redirect("/admin/blog?error=invalid");
  try {
    await checkAdmin(user.id);
    await prisma.blogPost.update({ where: { id }, data: { isPublished: mode === "publish", publishedAt: mode === "publish" ? new Date() : null } });
  } catch { redirect("/admin/blog?error=save"); }
  revalidatePath("/blog", "layout");
  redirect("/admin/blog?success=publication");
}

export async function deletePost(form: FormData) {
  const user = await requireAdmin();
  const id = form.get("id");
  if (typeof id !== "string" || !id || form.get("confirm") !== "yes") redirect("/admin/blog?error=confirmation");
  try {
    await checkAdmin(user.id);
    await prisma.blogPost.delete({ where: { id } });
  } catch { redirect("/admin/blog?error=delete"); }
  revalidatePath("/blog", "layout");
  redirect("/admin/blog?success=deleted");
}
