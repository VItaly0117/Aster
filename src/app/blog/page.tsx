import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { makeExcerpt } from "@/lib/blog";
import { blogSlug } from "@/lib/blog-public";
import { buildBlogWhere, normalizeListingPage } from "@/lib/blog-query";

export const dynamic = "force-dynamic";
export const metadata = { title: "Blog", description: "Articles about learning and professional growth." };
export default async function BlogPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const query = typeof params.search === "string" ? params.search : "";
  const category = typeof params.category === "string" ? params.category : "";
  const data = await (async () => {
    try {
      const where = buildBlogWhere(query, category);
      const [totalItems, categoryRows] = await Promise.all([
        prisma.blogPost.count({ where }),
        prisma.blogPost.findMany({
          where: { isPublished: true, category: { not: null } },
          distinct: ["category"],
          select: { category: true },
          orderBy: { category: "asc" },
        }),
      ]);
      const totalPages = Math.ceil(totalItems / 9);
      const requestedPage = normalizeListingPage(params.page);
      const page = totalPages === 0 ? 1 : Math.min(requestedPage, totalPages);
      const posts = await prisma.blogPost.findMany({
        where,
        orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
        skip: (page - 1) * 9,
        take: 9,
        select: { id: true, title: true, body: true, category: true, publishedAt: true, createdAt: true },
      });
      return {
        posts,
        categories: categoryRows.flatMap(row => row.category ? [row.category] : []),
        page,
        totalItems,
        totalPages,
      };
    }
    catch { return null; }
  })();
  if (!data) return <main className="p-8"><h1>The blog is temporarily unavailable</h1><p>Please try again later.</p></main>;
  const { posts, categories, page, totalItems, totalPages } = data;
  const result = { items: posts, page, totalItems, totalPages, hasPrev: page > 1, hasNext: page < totalPages };
  const href = (page: number) => `/blog?${new URLSearchParams({ search: query, category, page: String(page) })}`;
  return <main className="mx-auto max-w-5xl px-4 py-10">
    <h1 className="text-3xl font-semibold">Blog</h1>
    <form action="/blog" method="get" className="my-6 flex flex-wrap items-end gap-4">
      <label className="grid gap-1">Search<input name="search" type="search" defaultValue={query} className="rounded-control border p-2" /></label>
      <label className="grid gap-1">Category<select name="category" defaultValue={category} className="rounded-control border p-2"><option value="">All categories</option>{categories.map(name => <option key={name}>{name}</option>)}</select></label>
      <button className="rounded-control bg-brand-strong px-4 py-2 text-white">Apply</button><Link href="/blog" className="underline">Reset</Link>
    </form>
    {result.items.length === 0 ? <p>No articles found.</p> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{result.items.map(post => <article key={post.id} className="min-w-0 rounded-control border p-4">
      <p>{post.category}</p><h2 className="text-xl font-semibold"><Link className="underline" href={`/blog/${blogSlug(post)}`}>{post.title}</Link></h2>
      <time dateTime={(post.publishedAt ?? post.createdAt).toISOString()}>{(post.publishedAt ?? post.createdAt).toLocaleDateString("en-GB")}</time>
      <p className="mt-3 break-words">{makeExcerpt(post.body, 180)}</p>
    </article>)}</div>}
    {result.totalPages > 1 && <nav aria-label="Blog pages" className="mt-6 flex gap-4">{result.hasPrev && <Link className="underline" href={href(result.page - 1)}>Previous</Link>}<span>{result.page} / {result.totalPages}</span>{result.hasNext && <Link className="underline" href={href(result.page + 1)}>Next</Link>}</nav>}
  </main>;
}
