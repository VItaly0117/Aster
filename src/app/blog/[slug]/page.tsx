import { Breadcrumbs } from "@/components/breadcrumbs";
import { cache } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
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
  if (data.unavailable) return <main className="p-8"><h1>This article is temporarily unavailable</h1></main>;
  if (!data.post) notFound();
  const post = data.post;
  if (slug !== blogSlug(post)) redirect(`/blog/${blogSlug(post)}`);
  let related: { id: string; title: string }[] = [];
  try { related = await prisma.blogPost.findMany({ where: { isPublished: true, id: { not: post.id } }, orderBy: { publishedAt: "desc" }, take: 3, select: { id: true, title: true } }); } catch {}
  return <main className="mx-auto max-w-3xl px-4 py-10">
    <Breadcrumbs items={[{ label: "Blog", href: "/blog" }, { label: post.title }]} />
    <Link className="underline" href="/blog">Back to the blog</Link>
    <article className="mt-6 break-words"><h1 className="text-3xl font-semibold">{post.title}</h1><p className="my-3">{post.category}</p>
      <time dateTime={(post.publishedAt ?? post.createdAt).toISOString()}>{(post.publishedAt ?? post.createdAt).toLocaleDateString("en-GB")}</time>
      <div className="mt-6 space-y-4 leading-7">{post.body.split(/\r?\n\s*\r?\n/).map((paragraph, i) => <p className="whitespace-pre-wrap" key={i}>{paragraph}</p>)}</div>
    </article>
    {related.length > 0 && <section className="mt-10"><h2 className="text-xl font-semibold">More articles</h2><ul className="mt-3 space-y-2">{related.map(item => <li key={item.id}><Link className="underline" href={`/blog/${blogSlug(item)}`}>{item.title}</Link></li>)}</ul></section>}
  </main>;
}
