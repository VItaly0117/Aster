import { Breadcrumbs } from "@/components/breadcrumbs";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { sortCategoryNames } from "@/lib/categories";

export const dynamic = "force-dynamic";
export const metadata = { title: "Категорії курсів", description: "Оберіть напрям навчання та перегляньте опубліковані курси." };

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
    <Breadcrumbs items={[{ label: "Категорії" }]} />
    <h1 className="text-3xl font-semibold">Категорії курсів</h1>
    {!categories ? <p role="status">Категорії тимчасово недоступні. Спробуйте пізніше.</p>
      : categories.length === 0 ? <p className="mt-6">Категорій поки немає.</p>
      : <ul className="mt-6 grid gap-4 sm:grid-cols-2">{categories.map((category) =>
        <li key={category.id} className="rounded-control border p-4">
          <Link className="underline" href={`/categories/${encodeURIComponent(category.slug)}`}>{category.name}</Link>
          <p>Опублікованих курсів: {category._count.courses}</p>
        </li>)}</ul>}
    <Link className="mt-6 inline-block underline" href="/catalog">Усі курси</Link>
  </main>;
}
