import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading, Panel } from "@/components/ui/page";
import { ADMIN_BUTTON, ADMIN_BUTTON_SM } from "@/lib/admin-styles";
import { requireAdmin } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { changePublication } from "./actions";
export const dynamic = "force-dynamic";
export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  await requireAdmin();
  const status = await searchParams;
  const posts = await (async () => { try { return await prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } }); } catch { return null; } })();
  return (
    <main>
      <PageHeading
        title="Manage blog"
        actions={<Link className={ADMIN_BUTTON} href="/admin/blog/new">Create article</Link>}
      />
      {status.error && <Alert tone="danger" className="mb-4">We could not complete the action. Check the details and try again.</Alert>}
      {status.success && <Alert tone="success" className="mb-4">Changes saved.</Alert>}
      {!posts ? (
        <EmptyState title="The blog is temporarily unavailable." />
      ) : posts.length === 0 ? (
        <EmptyState title="There are no articles yet." />
      ) : (
        <Panel as="div" className="p-0">
          <ul className="divide-y divide-line-soft">
            {posts.map(post => (
              <li key={post.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold text-foreground">
                    <Link className="hover:text-brand" href={`/admin/blog/${post.id}`}>{post.title}</Link>
                  </h2>
                  {post.category && <p className="text-xs text-muted">{post.category}</p>}
                </div>
                <Badge tone={post.isPublished ? "success" : "neutral"}>{post.isPublished ? "Published" : "Draft"}</Badge>
                <form action={changePublication}>
                  <input type="hidden" name="id" value={post.id} />
                  <input type="hidden" name="mode" value={post.isPublished ? "unpublish" : "publish"} />
                  <button className={ADMIN_BUTTON_SM} type="submit">{post.isPublished ? "Unpublish" : "Publish"}</button>
                </form>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </main>
  );
}
