import { ScrollProgress } from "@/components/scroll-progress";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { cache } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageShell } from "@/components/ui/page";
import { prisma } from "@/lib/prisma";
import { makeExcerpt } from "@/lib/blog";
import { blogSlug, blogIdFromSlug } from "@/lib/blog-public";

export const dynamic = "force-dynamic";
const loadPost = cache(async (slug: string) => {
  const id = blogIdFromSlug(slug);
  if (!id) return { post: null, unavailable: false };
  try { return { post: await prisma.blogPost.findFirst({ where: { id, isPublished: true } }), unavailable: false }; }
  catch { return { post: null, unavailable: true }; }
});
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const data = await loadPost((await params).slug);
  return data.post ? { title: data.post.title, description: makeExcerpt(data.post.body, 160) } : { title: "Article unavailable" };
}
export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const data = await loadPost(slug);
  if (data.unavailable) {
    return (
      <PageShell width="reading">
        <EmptyState title="This article is temporarily unavailable">Please try again later.</EmptyState>
      </PageShell>
    );
  }
  if (!data.post) notFound();
  const post = data.post;
  if (slug !== blogSlug(post)) redirect(`/blog/${blogSlug(post)}`);
  let related: { id: string; title: string }[] = [];
  try { related = await prisma.blogPost.findMany({ where: { isPublished: true, id: { not: post.id } }, orderBy: { publishedAt: "desc" }, take: 3, select: { id: true, title: true } }); } catch {}
  return (
    <PageShell width="reading">
      <Breadcrumbs items={[{ label: "Blog", href: "/blog" }, { label: post.title }]} />
      <ScrollProgress />
      <article className="break-words">
        <header className="mb-8 flex flex-col gap-4">
          {post.category && <Badge tone="brand" className="w-fit px-3 py-1.5 text-[11px] font-semibold">{post.category}</Badge>}
          <h1 className="font-display text-4xl leading-[1.15] text-foreground lg:text-[44px]">{post.title}</h1>
          <time className="text-sm text-muted" dateTime={(post.publishedAt ?? post.createdAt).toISOString()}>
            {(post.publishedAt ?? post.createdAt).toLocaleDateString("en-GB", { dateStyle: "long" })}
          </time>
        </header>
        <div className="space-y-5 text-[17px] leading-8 text-foreground">
          {post.body.split(/\r?\n\s*\r?\n/).map((paragraph, i) => <p className="whitespace-pre-wrap" key={i}>{paragraph}</p>)}
        </div>
      </article>
      <Link className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-brand-strong" href="/blog">
        <ArrowLeft aria-hidden="true" className="size-4" /> Back to the blog
      </Link>
      {related.length > 0 && (
        <section className="mt-12 border-t border-line pt-8">
          <h2 className="font-display text-2xl text-foreground">More articles</h2>
          <ul className="mt-4 grid gap-3">
            {related.map(item => (
              <li key={item.id}>
                <Link className="block rounded-card bg-surface px-5 py-4 text-[15px] font-semibold text-foreground shadow-card hover:text-brand" href={`/blog/${blogSlug(item)}`}>
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </PageShell>
  );
}
