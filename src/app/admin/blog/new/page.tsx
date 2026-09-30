import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guards";
import { PostForm } from "../post-form";
export const dynamic = "force-dynamic";
export default async function NewPostPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  return <main className="mx-auto max-w-3xl px-4 py-10"><Link className="underline" href="/admin/blog">До списку</Link><h1 className="text-3xl font-semibold">Нова стаття</h1>{(await searchParams).error && <p role="alert">Перевірте заголовок, текст і категорію.</p>}<PostForm /></main>;
}
