import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import { loadModuleTestEditor } from "@/lib/admin-tests-data";
import { canDeleteTest } from "@/lib/test-validation";
import { deleteQuestionAction, deleteTestAction } from "../../../test-actions";
import { CreateTestForm, QuestionForm, TestTitleForm } from "../../../test-forms";

// Редактор тесту модуля — Епік 14, частина 3. Модуль шукається лише в courseId з URL.
export const dynamic = "force-dynamic";

export default async function ModuleTestEditorPage({ params }: PageProps<"/admin/courses/[courseId]/content/modules/[moduleId]/test">) {
  const { courseId, moduleId } = await params;
  let moduleRow: Awaited<ReturnType<typeof loadModuleTestEditor>> = null;
  try {
    moduleRow = await loadModuleTestEditor(courseId, moduleId);
  } catch (error) {
    console.error("[admin/tests] Не вдалося завантажити тест:", error);
    return (
      <main>
        <p role="alert" className="rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
          Не вдалося завантажити тест. Спробуйте оновити сторінку пізніше.
        </p>
      </main>
    );
  }
  if (!moduleRow) {
    notFound();
  }
  const test = moduleRow.test;
  const deleteRule = test ? canDeleteTest(test._count.attempts) : null;

  return (
    <main className="max-w-3xl">
      <Link href={`/admin/courses/${courseId}/content`} className="text-sm text-blue-600 underline">
        ← До структури курсу
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">Тест модуля «{moduleRow.title}»</h1>
      <p className="mt-1 text-sm text-neutral-500">{moduleRow.course.title}</p>

      {!test ? (
        <section className="mt-6 rounded border border-neutral-200 p-4">
          <p className="mb-4 text-sm text-neutral-600">У модуля ще немає тесту. Тест створюється одразу з першим питанням.</p>
          <CreateTestForm courseId={courseId} moduleId={moduleRow.id} />
        </section>
      ) : (
        <>
          <div className="mt-6">
            <TestTitleForm courseId={courseId} testId={test.id} title={test.title} />
          </div>
          {test._count.attempts > 0 && (
            <p className="mt-4 rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
              Тест уже проходили (спроб: {test._count.attempts}). Збережені результати — це числа на момент
              проходження: зміни питань їх не перераховують.
            </p>
          )}
          <p className="mt-4 text-sm">
            <Link href={`/courses/${courseId}/modules/${moduleRow.id}/test`} className="text-blue-600 underline">
              Переглянути як студент
            </Link>
          </p>

          <ol className="mt-6 space-y-4">
            {test.questions.map((question, index) => (
              <li key={question.id} className="rounded border border-neutral-200 p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="font-semibold">Питання {index + 1}</h2>
                  <ActionButton
                    action={deleteQuestionAction}
                    fields={{ courseId, testId: test.id, questionId: question.id }}
                    label="Видалити питання"
                    className="text-xs text-red-700 underline"
                  />
                </div>
                <QuestionForm courseId={courseId} testId={test.id} question={question} />
              </li>
            ))}
          </ol>

          <section className="mt-8 rounded border border-dashed border-neutral-300 p-4">
            <h2 className="mb-3 font-semibold">Нове питання</h2>
            <QuestionForm courseId={courseId} testId={test.id} />
          </section>

          <section className="mt-10 border-t border-neutral-200 pt-6">
            <h2 className="text-lg font-semibold text-red-700">Видалення тесту</h2>
            {deleteRule?.ok ? (
              <div className="mt-2">
                <ActionButton
                  action={deleteTestAction}
                  fields={{ courseId, testId: test.id }}
                  label="Видалити тест разом з усіма питаннями"
                  className="rounded border border-red-300 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
                />
              </div>
            ) : (
              <p className="mt-2 text-sm text-neutral-600">{deleteRule && !deleteRule.ok && deleteRule.message}</p>
            )}
          </section>
        </>
      )}
    </main>
  );
}
