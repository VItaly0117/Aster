import { Breadcrumbs } from "@/components/breadcrumbs";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, ChartNoAxesCombined, CodeXml, GraduationCap, Languages, Megaphone, PenTool, Sparkles, Users, type LucideIcon } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading, PageShell } from "@/components/ui/page";
import { prisma } from "@/lib/prisma";
import { sortCategoryNames } from "@/lib/categories";
import { buttonClassName } from "@/lib/ui-variants";

export const dynamic = "force-dynamic";
export const metadata = { title: "Course categories", description: "Choose a field of study and browse the published courses." };

const ICONS: LucideIcon[] = [CodeXml, Sparkles, ChartNoAxesCombined, BriefcaseBusiness, Megaphone, Languages, Users, GraduationCap, PenTool];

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
  return (
    <PageShell width="wide">
      <Breadcrumbs items={[{ label: "Categories" }]} />
      <PageHeading
        eyebrow="Categories"
        title="Course categories"
        description="Choose a field of study and browse the published courses."
        actions={<Link className={buttonClassName({ variant: "secondary" })} href="/catalog">All courses</Link>}
      />
      {!categories ? (
        <EmptyState title="Categories are temporarily unavailable">Please try again later.</EmptyState>
      ) : categories.length === 0 ? (
        <EmptyState title="There are no categories yet" />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => {
            const Icon = ICONS[index % ICONS.length];
            return (
              <li key={category.id} data-reveal className="relative flex flex-col gap-4 rounded-card bg-surface p-6 shadow-card transition duration-300 focus-within:shadow-float hover:-translate-y-1 hover:shadow-float">
                <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-[14px] bg-brand-soft text-brand">
                  <Icon className="size-5" />
                </span>
                <h2 className="font-display text-2xl leading-[1.2] text-foreground">
                  <Link
                    className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-brand"
                    href={`/categories/${encodeURIComponent(category.slug)}`}
                  >
                    {category.name}
                  </Link>
                </h2>
                <p className="flex items-center justify-between text-sm text-muted">
                  <span>
                    Published courses: <strong className="font-semibold text-foreground">{category._count.courses}</strong>
                  </span>
                  <ArrowRight aria-hidden="true" className="size-4 text-brand" />
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </PageShell>
  );
}
