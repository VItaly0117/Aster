import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { categoryCatalogHref } from "@/lib/category-links";

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let category;
  try { category = await prisma.category.findUnique({ where: { slug }, select: { name: true } }); }
  catch { return <main className="p-8"><h1>This category is temporarily unavailable</h1><p>Please try again later.</p></main>; }
  if (!category) notFound();
  redirect(categoryCatalogHref(category.name));
}
