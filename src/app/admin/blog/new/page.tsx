import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { PageHeading, Panel } from "@/components/ui/page";
import { requireAdmin } from "@/lib/auth-guards";
import { PostForm } from "../post-form";
export const dynamic = "force-dynamic";
export default async function NewPostPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  return (
    <main className="max-w-3xl">
      <Link className="text-sm font-semibold text-brand hover:text-brand-strong" href="/admin/blog">← Back to list</Link>
      <PageHeading className="mt-3" title="New article" />
      {(await searchParams).error && <Alert tone="danger" className="mb-4">Check the title, text and category.</Alert>}
      <Panel className="p-6 lg:p-8"><PostForm /></Panel>
    </main>
  );
}
