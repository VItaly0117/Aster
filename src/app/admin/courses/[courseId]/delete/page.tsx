import Link from "next/link";
import { notFound } from "next/navigation";
import { canDeleteCourse } from "@/lib/course-rules";
import { prisma } from "@/lib/prisma";
import { DeleteCourseForm, PublishToggle } from "../../course-controls";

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
    console.error("[admin/courses/delete] Не вдалося завантажити курс:", error);
    return { type: "error" as const };
  }
}

export default async function DeleteCoursePage({ params }: PageProps<"/admin/courses/[courseId]/delete">) {
  const { courseId } = await params;
  const data = await loadCourse(courseId);
  if (data.type === "error") {
    return (
      <main>
        <p role="alert" className="rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
          Не вдалося завантажити курс. Спробуйте оновити сторінку пізніше.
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
      <Link href={`/admin/courses/${course.id}/edit`} className="text-sm text-blue-600 underline">
        ← До редагування
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">Видалити курс «{course.title}»?</h1>

      {rule.ok ? (
        <div className="mt-4 space-y-4">
          <p className="text-sm">
            На курс ніхто не записаний. Разом із курсом буде безповоротно видалено всі його модулі (
            {course._count.modules}), уроки, матеріали, тести й практичні завдання.
          </p>
          <DeleteCourseForm courseId={course.id} />
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
            Видалити не можна. {rule.message}
          </p>
          {rule.suggestUnpublish && <PublishToggle courseId={course.id} isPublished={course.isPublished} />}
        </div>
      )}
    </main>
  );
}
