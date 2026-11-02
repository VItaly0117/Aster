import { Breadcrumbs } from "@/components/breadcrumbs";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { sortCategoryNames } from "@/lib/categories";

export const dynamic = "force-dynamic";
export const metadata = { title: "Course categories", description: "Choose a field of study and browse the published courses." };

export default async function CategoriesPage() {
  const data = await (async () => {
    try {
      return await prisma.category.findMany({
        include: { _count: { select: { courses: { where: { isPublished: true } } } } },
      });
    } catch { return null; }
  })();
  const names = data ? sortCategoryNames(data.map((item) => item.name)) : [];
  const categories = data?.sort((a, b) => names.indexOf(a.name) - names.indexOf(b.name));
  return <main className="mx-auto max-w-5xl px-4 py-10">
    <Breadcrumbs items={[{ label: "Categories" }]} />
    <h1 className="text-3xl font-semibold">Course categories</h1>
    {!categories ? <p role="status">Categories are temporarily unavailable. Please try again later.</p>
      : categories.length === 0 ? <p className="mt-6">There are no categories yet.</p>
      : <ul className="mt-6 grid gap-4 sm:grid-cols-2">{categories.map((category) =>
        <li key={category.id} className="rounded-control border p-4">
          <Link className="underline" href={`/categories/${encodeURIComponent(category.slug)}`}>{category.name}</Link>
          <p>Published courses: {category._count.courses}</p>
        </li>)}</ul>}
    <Link className="mt-6 inline-block underline" href="/catalog">All courses</Link>
  </main>;
}
