import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { changePublication } from "./actions";
export const dynamic = "force-dynamic";
export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  await requireAdmin();
  const status = await searchParams;
  const posts = await (async () => { try { return await prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } }); } catch { return null; } })();
  return <main className="mx-auto max-w-5xl px-4 py-10"><h1 className="text-3xl font-semibold">Керування блогом</h1>
    {status.error && <p role="alert">Не вдалося виконати дію. Перевірте дані та повторіть спробу.</p>}
    {status.success && <p role="status">Зміни збережено.</p>}
    <Link className="my-4 inline-block underline" href="/admin/blog/new">Створити статтю</Link>
    {!posts ? <p>Блог тимчасово недоступний.</p> : posts.length === 0 ? <p>Статей поки немає.</p> : <ul className="space-y-4">{posts.map(post => <li key={post.id} className="rounded-control border p-4">
      <h2 className="text-xl"><Link className="underline" href={`/admin/blog/${post.id}`}>{post.title}</Link></h2><p>{post.isPublished ? "Опубліковано" : "Чернетка"}</p>
      <form action={changePublication} className="mt-2"><input type="hidden" name="id" value={post.id} /><input type="hidden" name="mode" value={post.isPublished ? "unpublish" : "publish"} /><button className="underline">{post.isPublished ? "Зняти з публікації" : "Опублікувати"}</button></form>
    </li>)}</ul>}
  </main>;
}
