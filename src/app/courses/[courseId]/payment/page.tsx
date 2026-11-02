import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { PriceTag } from "@/components/price-tag";
import { Breadcrumbs } from "@/components/breadcrumbs";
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
  if (!data) return <main className="p-8"><h1>Payment is temporarily unavailable</h1><p>Please try again later.</p></main>;
  if (!data.course) notFound();
  if (!data.student || data.student.isBlocked) return <main className="p-8"><h1>Payment access is restricted</h1></main>;
  if (data.enrollment) redirect("/dashboard");
  if (data.course.price === 0) redirect(`/courses/${courseId}`);
  return <main className="mx-auto max-w-xl px-4 py-10">
    <Breadcrumbs items={[{ label: data.course.title, href: `/courses/${courseId}` }, { label: "Demo payment" }]} />
    <h1 className="text-3xl font-semibold">Demo payment</h1>
    <p className="mt-4">{data.course.title} — <PriceTag price={data.course.price} discountPrice={data.course.isDiscounted ? data.course.discountPrice : null} /></p>
    <p className="my-4 rounded-control border border-amber-300 bg-amber-50 p-4 text-amber-950">This is a learning demo. No money is charged. Do not enter real bank details.</p>
    <DemoPaymentForm courseId={courseId} />
    <Link className="mt-6 inline-block underline" href={`/courses/${courseId}`}>Back to the course</Link>
  </main>;
}
