import Link from "next/link";
import { notFound } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading, Panel } from "@/components/ui/page";
import { requireAdmin } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { PostForm } from "../post-form";
import { deletePost } from "../actions";
import { ADMIN_BUTTON_DANGER_SOLID } from "@/lib/admin-styles";
export const dynamic = "force-dynamic";
export default async function EditPostPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  let post;
  try { post = await prisma.blogPost.findUnique({ where: { id } }); } catch { return <main><EmptyState title="The blog is temporarily unavailable." /></main>; }
  if (!post) notFound();
  return (
    <main className="max-w-3xl">
      <Link className="text-sm font-semibold text-brand hover:text-brand-strong" href="/admin/blog">← Back to list</Link>
      <PageHeading className="mt-3" title="Edit article" />
      {(await searchParams).error && <Alert tone="danger" className="mb-4">Check the title, text and category.</Alert>}
      <Panel className="p-6 lg:p-8"><PostForm post={post} /></Panel>
      <form action={deletePost} className="mt-8 rounded-card border border-danger-line bg-surface p-6">
        <h2 className="font-display text-2xl text-danger">Delete article</h2>
        <p className="mt-1 text-sm text-muted">This action cannot be undone.</p>
        <input type="hidden" name="id" value={id} />
        <label className="my-4 flex items-center gap-2 text-sm"><input type="checkbox" name="confirm" value="yes" required className="size-4 accent-brand" /> I confirm deleting this article</label>
        <button className={ADMIN_BUTTON_DANGER_SOLID} type="submit">Delete</button>
      </form>
    </main>
  );
}
