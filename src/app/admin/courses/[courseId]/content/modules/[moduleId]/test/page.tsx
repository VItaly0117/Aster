import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import { loadModuleTestEditor } from "@/lib/admin-tests-data";
import { canDeleteTest } from "@/lib/test-validation";
import { deleteQuestionAction, deleteTestAction } from "../../../test-actions";
import { CreateTestForm, QuestionForm, TestTitleForm } from "../../../test-forms";
import { alertClassName, cx } from "@/lib/ui-variants";
import { ADMIN_BUTTON_DANGER_SM } from "@/lib/admin-styles";

// Редактор тесту модуля — Епік 14, частина 3. Модуль шукається лише в courseId з URL.
export const dynamic = "force-dynamic";

export default async function ModuleTestEditorPage({ params }: PageProps<"/admin/courses/[courseId]/content/modules/[moduleId]/test">) {
  const { courseId, moduleId } = await params;
  let moduleRow: Awaited<ReturnType<typeof loadModuleTestEditor>> = null;
  try {
    moduleRow = await loadModuleTestEditor(courseId, moduleId);
  } catch (error) {
    console.error("[admin/tests] Failed to load the test:", error);
    return (
      <main>
        <p role="alert" className={alertClassName("warning")}>
          We could not load the test. Please refresh the page later.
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
      <Link href={`/admin/courses/${courseId}/content`} className="text-sm text-brand font-semibold hover:text-brand-strong">
        ← Back to course structure
      </Link>
      <h1 className="mt-2 font-display text-[32px] leading-[1.15] text-foreground">Module test “{moduleRow.title}”</h1>
      <p className="mt-1 text-sm text-muted">{moduleRow.course.title}</p>

      {!test ? (
        <section className="mt-6 rounded-card bg-surface shadow-card p-4">
          <p className="mb-4 text-sm text-muted-strong">This module has no test yet. A test is created together with its first question.</p>
          <CreateTestForm courseId={courseId} moduleId={moduleRow.id} />
        </section>
      ) : (
        <>
          <div className="mt-6">
            <TestTitleForm courseId={courseId} testId={test.id} title={test.title} />
          </div>
          {test._count.attempts > 0 && (
            <p className={cx(alertClassName("warning"), "mt-4")}>
              This test has already been taken (attempts: {test._count.attempts}). Saved results are numbers from the moment of taking the test; changing questions does not recalculate them.
            </p>
          )}
          <p className="mt-4 text-sm">
            <Link href={`/courses/${courseId}/modules/${moduleRow.id}/test`} className="text-brand font-semibold hover:text-brand-strong">
              Preview as student
            </Link>
          </p>

          <ol className="mt-6 space-y-4">
            {test.questions.map((question, index) => (
              <li key={question.id} className="rounded-card bg-surface shadow-card p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="font-semibold">Question {index + 1}</h2>
                  <ActionButton
                    action={deleteQuestionAction}
                    fields={{ courseId, testId: test.id, questionId: question.id }}
                    label="Delete question"
                    className="text-xs text-danger font-semibold hover:underline"
                  />
                </div>
                <QuestionForm courseId={courseId} testId={test.id} question={question} />
              </li>
            ))}
          </ol>

          <section className="mt-8 rounded-card border border-dashed border-line-strong bg-surface p-5">
            <h2 className="mb-3 font-semibold">New question</h2>
            <QuestionForm courseId={courseId} testId={test.id} />
          </section>

          <section className="mt-10 border-t border-line pt-6">
            <h2 className="font-display text-2xl text-danger">Delete test</h2>
            {deleteRule?.ok ? (
              <div className="mt-2">
                <ActionButton
                  action={deleteTestAction}
                  fields={{ courseId, testId: test.id }}
                  label="Delete the test with all its questions"
                  className={ADMIN_BUTTON_DANGER_SM}
                />
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted-strong">{deleteRule && !deleteRule.ok && deleteRule.message}</p>
            )}
          </section>
        </>
      )}
    </main>
  );
}
