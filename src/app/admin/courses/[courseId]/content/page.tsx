import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import { loadCourseContent, type CourseContent } from "@/lib/admin-content-data";
import { moveLessonAction, moveModuleAction } from "./actions";
import { AddModuleForm, RenameModuleForm } from "./content-forms";

// Структура курсу — Епік 14, частина 2: модулі й уроки вкладеним списком, порядок кнопками
// «вгору/вниз», додавання/перейменування, посилання на редагування й видалення.
export const dynamic = "force-dynamic";

const TYPE_LABELS = { TEXT: "Текст", VIDEO: "Відео", PRESENTATION: "Презентація" } as const;
const moveButtonClassName =
  "rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100 disabled:opacity-40";

async function load(courseId: string): Promise<{ type: "ok"; course: CourseContent | null } | { type: "error" }> {
  try {
    return { type: "ok", course: await loadCourseContent(courseId) };
  } catch (error) {
    console.error("[admin/content] Не вдалося завантажити структуру курсу:", error);
    return { type: "error" };
  }
}

export default async function CourseContentPage({ params, searchParams }: PageProps<"/admin/courses/[courseId]/content">) {
  const { courseId } = await params;
  const { deleted } = await searchParams;
  const data = await load(courseId);
  if (data.type === "error") {
    return (
      <main>
        <p role="alert" className="rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
          Не вдалося завантажити структуру курсу. Спробуйте оновити сторінку пізніше.
        </p>
      </main>
    );
  }
  const course = data.course;
  if (!course) {
    notFound();
  }
  const base = `/admin/courses/${course.id}/content`;

  return (
    <main className="max-w-4xl">
      <Link href={`/admin/courses/${course.id}/edit`} className="text-sm text-blue-600 underline">
        ← До курсу
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">Структура: {course.title}</h1>
      <p className="mt-1 text-sm text-neutral-500">{course.isPublished ? "Опубліковано" : "Чернетка"}</p>

      {deleted && (
        <p role="status" className="mt-4 rounded bg-green-50 px-3 py-2 text-sm text-green-700">
          {deleted === "module" ? "Модуль видалено." : deleted === "test" ? "Тест видалено." : "Урок видалено."}
        </p>
      )}

      {course.modules.length === 0 ? (
        <p className="mt-6 text-sm text-neutral-500">Модулів ще немає — додайте перший.</p>
      ) : (
        <ol className="mt-6 space-y-4">
          {course.modules.map((module, moduleIndex) => (
            <li key={module.id} className="rounded border border-neutral-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <span className="pt-1.5 text-sm text-neutral-500">{moduleIndex + 1}.</span>
                  <RenameModuleForm courseId={course.id} moduleId={module.id} title={module.title} />
                </div>
                <div className="flex flex-wrap items-start gap-1">
                  {moduleIndex > 0 && (
                    <ActionButton action={moveModuleAction} fields={{ courseId: course.id, moduleId: module.id, direction: "up" }} label="↑" ariaLabel={`Модуль «${module.title}» вгору`} className={moveButtonClassName} />
                  )}
                  {moduleIndex < course.modules.length - 1 && (
                    <ActionButton action={moveModuleAction} fields={{ courseId: course.id, moduleId: module.id, direction: "down" }} label="↓" ariaLabel={`Модуль «${module.title}» вниз`} className={moveButtonClassName} />
                  )}
                  <Link href={`${base}/modules/${module.id}/delete`} className="px-2 text-xs text-red-700 underline">
                    Видалити модуль
                  </Link>
                </div>
              </div>

              <p className="mt-2 text-xs text-neutral-500">
                {module.test ? `✓ Є тест (${module.test._count.questions} пит.)` : "Тесту немає"}
                {" · "}
                <Link href={`${base}/modules/${module.id}/test`} className="text-blue-600 underline">
                  {module.test ? "Редагувати тест" : "Створити тест"}
                </Link>
              </p>

              {module.lessons.length === 0 ? (
                <p className="mt-3 text-sm text-neutral-500">Уроків ще немає.</p>
              ) : (
                <ol className="mt-3 divide-y divide-neutral-100 border-t border-neutral-100">
                  {module.lessons.map((lesson, lessonIndex) => (
                    <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                      <span>
                        <span className="text-neutral-500">
                          {moduleIndex + 1}.{lessonIndex + 1}
                        </span>{" "}
                        <Link href={`${base}/lessons/${lesson.id}`} className="font-medium hover:underline">
                          {lesson.title}
                        </Link>{" "}
                        <span className="text-xs text-neutral-500">
                          · {TYPE_LABELS[lesson.contentType]}
                          {lesson._count.materials > 0 && ` · матеріалів: ${lesson._count.materials}`}
                          {lesson._count.assignments > 0 && " · ✓ є завдання"}
                          {lesson._count.lessonCompletions > 0 && ` · пройшли: ${lesson._count.lessonCompletions}`}
                        </span>
                      </span>
                      <span className="flex flex-wrap items-center gap-1">
                        {lessonIndex > 0 && (
                          <ActionButton action={moveLessonAction} fields={{ courseId: course.id, lessonId: lesson.id, direction: "up" }} label="↑" ariaLabel={`Урок «${lesson.title}» вгору`} className={moveButtonClassName} />
                        )}
                        {lessonIndex < module.lessons.length - 1 && (
                          <ActionButton action={moveLessonAction} fields={{ courseId: course.id, lessonId: lesson.id, direction: "down" }} label="↓" ariaLabel={`Урок «${lesson.title}» вниз`} className={moveButtonClassName} />
                        )}
                        <Link href={`${base}/lessons/${lesson.id}`} className="px-2 text-xs text-blue-600 underline">
                          Редагувати
                        </Link>
                        <Link href={`${base}/lessons/${lesson.id}/delete`} className="px-2 text-xs text-red-700 underline">
                          Видалити
                        </Link>
                      </span>
                    </li>
                  ))}
                </ol>
              )}
              <Link href={`${base}/lessons/new?moduleId=${module.id}`} className="mt-3 inline-block text-sm text-blue-600 underline">
                + Додати урок
              </Link>
            </li>
          ))}
        </ol>
      )}

      <section className="mt-8">
        <AddModuleForm courseId={course.id} />
      </section>
    </main>
  );
}
