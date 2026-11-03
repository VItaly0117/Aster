import { notFound, redirect } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { PageShell } from "@/components/ui/page";
import { prisma } from "@/lib/prisma";
import { categoryCatalogHref } from "@/lib/category-links";

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let category;
  try { category = await prisma.category.findUnique({ where: { slug }, select: { name: true } }); }
  catch {
    return (
      <PageShell width="reading">
        <EmptyState title="This category is temporarily unavailable">Please try again later.</EmptyState>
      </PageShell>
    );
  }
  if (!category) notFound();
  redirect(categoryCatalogHref(category.name));
}
