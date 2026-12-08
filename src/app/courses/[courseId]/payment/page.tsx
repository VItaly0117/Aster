import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { PriceTag } from "@/components/price-tag";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading, PageShell, Panel } from "@/components/ui/page";
import { buttonClassName } from "@/lib/ui-variants";
import { DemoPaymentForm } from "./payment-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Demo payment", description: "A demonstration enrollment in a paid course. No real money is charged." };
export default async function PaymentPage({ params }: { params: Promise<{ courseId: string }> }) {
  const user = await requireUser();
  const { courseId } = await params;
  const data = await (async () => {
    try {
      const [course, enrollment, student] = await Promise.all([
        prisma.course.findFirst({ where: { id: courseId, isPublished: true }, select: { id: true, title: true, price: true, isDiscounted: true, discountPrice: true } }),
        prisma.enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId } } }),
        prisma.user.findUnique({ where: { id: user.id }, select: { isBlocked: true } }),
      ]);
      return { course, enrollment, student };
    } catch { return null; }
  })();
  if (!data) {
    return (
      <PageShell width="reading">
        <EmptyState title="Payment is temporarily unavailable">Please try again later.</EmptyState>
      </PageShell>
    );
  }
  if (!data.course) notFound();
  if (!data.student || data.student.isBlocked) {
    return (
      <PageShell width="reading">
        <EmptyState title="Payment access is restricted" />
      </PageShell>
    );
  }
  if (data.enrollment) redirect("/dashboard");
  if (data.course.price === 0) redirect(`/courses/${courseId}`);
  return (
    <PageShell width="reading">
      <Breadcrumbs items={[{ label: data.course.title, href: `/courses/${courseId}` }, { label: "Demo payment" }]} />
      <PageHeading eyebrow="Checkout" title="Demo payment" />
      <Panel as="div" className="p-6 shadow-float lg:p-8">
        <p className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line-soft pb-5">
          <span className="font-display text-2xl text-foreground">{data.course.title}</span>
          <span className="text-xl font-semibold text-brand">
            <PriceTag price={data.course.price} discountPrice={data.course.isDiscounted ? data.course.discountPrice : null} />
          </span>
        </p>
        <Alert tone="warning" className="my-5">
          This is a learning demo. No money is charged. Do not enter real bank details.
        </Alert>
        <DemoPaymentForm courseId={courseId} />
      </Panel>
      <Link className={`${buttonClassName({ variant: "secondary" })} mt-6`} href={`/courses/${courseId}`}>
        Back to the course
      </Link>
    </PageShell>
  );
}
