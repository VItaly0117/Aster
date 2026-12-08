import Link from "next/link";
import { notFound } from "next/navigation";
import { canDeleteCourse } from "@/lib/course-rules";
import { prisma } from "@/lib/prisma";
import { DeleteCourseForm, PublishToggle } from "../../course-controls";
import { alertClassName } from "@/lib/ui-variants";

// Окремий крок підтвердження видалення курсу — Епік 14. Правило (canDeleteCourse) ще раз
// перевіряється в Server Action у транзакції, ця сторінка лише пояснює наслідки.
export const dynamic = "force-dynamic";

async function loadCourse(courseId: string) {
  try {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: {
        id: true,
        title: true,
        isPublished: true,
        _count: { select: { enrollments: true, modules: true } },
      },
    });
    return { type: "ok" as const, course };
  } catch (error) {
    console.error("[admin/courses/delete] Failed to load the course:", error);
    return { type: "error" as const };
  }
}

export default async function DeleteCoursePage({ params }: PageProps<"/admin/courses/[courseId]/delete">) {
  const { courseId } = await params;
  const data = await loadCourse(courseId);
  if (data.type === "error") {
    return (
      <main>
        <p role="alert" className={alertClassName("warning")}>
          We could not load the course. Please refresh the page later.
        </p>
      </main>
    );
  }
  const { course } = data;
  if (!course) {
    notFound();
  }
  const rule = canDeleteCourse({ enrollmentCount: course._count.enrollments, isPublished: course.isPublished });

  return (
    <main className="max-w-2xl">
      <Link href={`/admin/courses/${course.id}/edit`} className="text-sm text-brand font-semibold hover:text-brand-strong">
        ← Back to editing
      </Link>
      <h1 className="mt-2 font-display text-[32px] leading-[1.15] text-foreground">Delete course “{course.title}”?</h1>

      {rule.ok ? (
        <div className="mt-4 space-y-4">
          <p className="text-sm">
            Nobody is enrolled in this course. Deleting it permanently removes all of its modules (
            {course._count.modules}), lessons, materials, tests and assignments.
          </p>
          <DeleteCourseForm courseId={course.id} />
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <p role="alert" className={alertClassName("danger")}>
            Deletion is not allowed. {rule.message}
          </p>
          {rule.suggestUnpublish && <PublishToggle courseId={course.id} isPublished={course.isPublished} />}
        </div>
      )}
    </main>
  );
}
