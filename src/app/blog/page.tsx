import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ImagePlaceholder } from "@/components/image-placeholder";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading, PageShell, Panel } from "@/components/ui/page";
import { Pagination } from "@/components/ui/pagination";
import { prisma } from "@/lib/prisma";
import { makeExcerpt } from "@/lib/blog";
import { blogSlug } from "@/lib/blog-public";
import { buildBlogWhere, normalizeListingPage } from "@/lib/blog-query";
import { FIELD_CONTROL_CLASS, FIELD_LABEL_CLASS } from "@/lib/field-styles";
import { buttonClassName } from "@/lib/ui-variants";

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
  if (!data) {
    return (
      <PageShell width="wide">
        <PageHeading eyebrow="Blog" title="Blog" />
        <EmptyState title="The blog is temporarily unavailable">Please try again later.</EmptyState>
      </PageShell>
    );
  }
  const { posts, categories, page, totalPages } = data;
  const href = (page: number) => `/blog?${new URLSearchParams({ search: query, category, page: String(page) })}`;
  return (
    <PageShell width="wide">
      <Breadcrumbs items={[{ label: "Blog" }]} />
      <PageHeading eyebrow="Blog" title="Stories and guides" description="Articles about learning and professional growth." />
      <Panel as="div" className="mb-8 p-5 shadow-float">
        <form action="/blog" method="get" aria-label="Filter articles" className="flex flex-wrap items-end gap-4">
          <label className="grid min-w-[220px] flex-1 gap-1.5">
            <span className={FIELD_LABEL_CLASS}>Search</span>
            <input name="search" type="search" defaultValue={query} className={FIELD_CONTROL_CLASS} />
          </label>
          <label className="grid min-w-[200px] gap-1.5">
            <span className={FIELD_LABEL_CLASS}>Category</span>
            <select name="category" defaultValue={category} className={FIELD_CONTROL_CLASS}>
              <option value="">All categories</option>
              {categories.map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
          <button className={buttonClassName()} type="submit">Apply</button>
          <Link href="/blog" className={buttonClassName({ variant: "secondary" })}>Reset</Link>
        </form>
      </Panel>
      {posts.length === 0 ? (
        <EmptyState title="No articles found">Try a different search or category.</EmptyState>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map(post => (
            <article key={post.id} data-reveal className="relative flex min-w-0 flex-col gap-3.5 rounded-card bg-surface p-3 shadow-card transition duration-300 focus-within:shadow-float hover:-translate-y-1 hover:shadow-float">
              <div className="h-[160px] overflow-hidden rounded-[12px]">
                <ImagePlaceholder category={`${post.category ?? ""} ${post.title}`} seed={post.id} />
              </div>
              <div className="flex flex-col gap-[9px] px-2 pb-2">
                {post.category && <Badge tone="brand" className="w-fit px-3 py-1.5 text-[11px] font-semibold">{post.category}</Badge>}
                <h2 className="font-display text-[23px] leading-[1.2] text-foreground">
                  <Link
                    className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-brand"
                    href={`/blog/${blogSlug(post)}`}
                  >
                    {post.title}
                  </Link>
                </h2>
                <time className="text-xs text-muted" dateTime={(post.publishedAt ?? post.createdAt).toISOString()}>
                  {(post.publishedAt ?? post.createdAt).toLocaleDateString("en-GB", { dateStyle: "long" })}
                </time>
                <p className="break-words text-sm leading-normal text-muted">{makeExcerpt(post.body, 180)}</p>
              </div>
            </article>
          ))}
        </div>
      )}
      <Pagination buildHref={href} label="Blog pages" page={page} totalPages={totalPages} className="mt-10 justify-center" />
    </PageShell>
  );
}
