import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { PostForm } from "../post-form";
import { deletePost } from "../actions";
export const dynamic = "force-dynamic";
export default async function EditPostPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  let post;
  try { post = await prisma.blogPost.findUnique({ where: { id } }); } catch { return <main className="p-8">Блог тимчасово недоступний.</main>; }
  if (!post) notFound();
  return <main className="mx-auto max-w-3xl px-4 py-10"><Link className="underline" href="/admin/blog">До списку</Link><h1 className="text-3xl font-semibold">Редагувати статтю</h1>
    {(await searchParams).error && <p role="alert">Перевірте заголовок, текст і категорію.</p>}<PostForm post={post} />
    <form action={deletePost} className="mt-10 rounded-control border border-danger-line p-4"><h2 className="font-semibold">Видалення статті</h2><p>Цю дію неможливо скасувати.</p><input type="hidden" name="id" value={id} /><label className="my-3 block"><input type="checkbox" name="confirm" value="yes" required /> Підтверджую видалення статті</label><button className="rounded-control bg-red-700 px-4 py-2 text-white">Видалити</button></form>
  </main>;
}
