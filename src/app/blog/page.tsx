import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { makeExcerpt } from "@/lib/blog";
import { blogSlug, selectBlogPosts } from "@/lib/blog-public";
import { paginate } from "@/lib/pagination";

export const dynamic = "force-dynamic";
export const metadata = { title: "Блог", description: "Статті про навчання та професійний розвиток." };
export default async function BlogPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const query = typeof params.search === "string" ? params.search : "";
  const category = typeof params.category === "string" ? params.category : "";
  const posts = await (async () => {
    try { return await prisma.blogPost.findMany({ where: { isPublished: true }, orderBy: [{ publishedAt: "desc" }, { id: "asc" }] }); }
    catch { return null; }
  })();
  if (!posts) return <main className="p-8"><h1>Блог тимчасово недоступний</h1><p>Спробуйте пізніше.</p></main>;
  const categories = [...new Set(posts.flatMap(post => post.category ? [post.category] : []))].sort();
  const result = paginate(selectBlogPosts(posts, query, category), Number(params.page), 9);
  const href = (page: number) => `/blog?${new URLSearchParams({ search: query, category, page: String(page) })}`;
  return <main className="mx-auto max-w-5xl px-4 py-10">
    <h1 className="text-3xl font-semibold">Блог</h1>
    <form action="/blog" method="get" className="my-6 flex flex-wrap items-end gap-4">
      <label className="grid gap-1">Пошук<input name="search" type="search" defaultValue={query} className="rounded border p-2" /></label>
      <label className="grid gap-1">Категорія<select name="category" defaultValue={category} className="rounded border p-2"><option value="">Усі категорії</option>{categories.map(name => <option key={name}>{name}</option>)}</select></label>
      <button className="rounded bg-blue-700 px-4 py-2 text-white">Застосувати</button><Link href="/blog" className="underline">Скинути</Link>
    </form>
    {result.items.length === 0 ? <p>Статей не знайдено.</p> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{result.items.map(post => <article key={post.id} className="min-w-0 rounded border p-4">
      <p>{post.category}</p><h2 className="text-xl font-semibold"><Link className="underline" href={`/blog/${blogSlug(post)}`}>{post.title}</Link></h2>
      <time dateTime={(post.publishedAt ?? post.createdAt).toISOString()}>{(post.publishedAt ?? post.createdAt).toLocaleDateString("uk-UA")}</time>
      <p className="mt-3 break-words">{makeExcerpt(post.body, 180)}</p>
    </article>)}</div>}
    {result.totalPages > 1 && <nav aria-label="Сторінки блогу" className="mt-6 flex gap-4">{result.hasPrev && <Link className="underline" href={href(result.page - 1)}>Попередня</Link>}<span>{result.page} / {result.totalPages}</span>{result.hasNext && <Link className="underline" href={href(result.page + 1)}>Наступна</Link>}</nav>}
  </main>;
}
