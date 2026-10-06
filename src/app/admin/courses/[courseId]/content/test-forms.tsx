"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { FormMessage, primaryButtonClassName, secondaryButtonClassName, TextArea } from "@/components/admin/fields";
import { INITIAL_ADMIN_FORM_STATE } from "@/lib/admin-form-state";
import { MAX_ANSWERS } from "@/lib/test-validation";
import { createTestAction, renameTestAction, saveAssignmentAction, saveQuestionAction } from "./test-actions";

const inputClassName = "rounded-control border border-line-strong px-3 py-1.5 text-sm";

interface QuestionValue {
  text: string;
  allowMultiple: boolean;
  answers: { text: string; isCorrect: boolean }[];
}

const EMPTY_QUESTION: QuestionValue = { text: "", allowMultiple: false, answers: [] };

/** values з AdminFormState (після помилки) -> початкові значення редактора. */
function fromValues(values: Record<string, string> | undefined): QuestionValue | null {
  if (!values) {
    return null;
  }
  const correct = new Set((values.correct ?? "").split(",").filter(Boolean).map(Number));
  return {
    text: values.text ?? "",
    allowMultiple: values.type === "multiple",
    answers: Array.from({ length: MAX_ANSWERS }, (_, index) => ({
      text: values[`answer.${index}`] ?? "",
      isCorrect: correct.has(index),
    })),
  };
}

function QuestionFields({ initial, idPrefix }: { initial: QuestionValue; idPrefix: string }) {
  const [multiple, setMultiple] = useState(initial.allowMultiple);
  const containerRef = useRef<HTMLDivElement>(null);
  // Після form.reset() радіокнопки повертаються до defaultChecked — вирівнюємо стан із DOM.
  useEffect(() => {
    const form = containerRef.current?.closest("form");
    const onReset = () => setMultiple(initial.allowMultiple);
    form?.addEventListener("reset", onReset);
    return () => form?.removeEventListener("reset", onReset);
  }, [initial.allowMultiple]);
  const rows = Array.from({ length: MAX_ANSWERS }, (_, index) => initial.answers[index] ?? { text: "", isCorrect: false });
  // Усі поля неконтрольовані (defaultValue/defaultChecked); батько перемонтовує компонент
  // (key) при зміні початкових значень. React 19 після Server Action робить form.reset() —
  // контрольовані поля розійшлися б із DOM.
  return (
    <div ref={containerRef} className="space-y-3">
      <TextArea label="Питання" name="text" id={`${idPrefix}-text`} rows={2} defaultValue={initial.text} maxLength={1000} />
      <fieldset className="flex flex-wrap gap-4 text-sm">
        <legend className="sr-only">Тип питання</legend>
        <label className="flex items-center gap-1">
          <input type="radio" name="type" value="single" defaultChecked={!initial.allowMultiple} onChange={() => setMultiple(false)} />
          Одна правильна відповідь
        </label>
        <label className="flex items-center gap-1">
          <input type="radio" name="type" value="multiple" defaultChecked={initial.allowMultiple} onChange={() => setMultiple(true)} />
          Кілька правильних відповідей
        </label>
      </fieldset>
      <div className="space-y-2">
        <p className="text-sm text-muted-strong">
          Варіанти (2–{MAX_ANSWERS}; порожні рядки ігноруються). Позначте {multiple ? "правильні" : "правильний"}:
        </p>
        {rows.map((row, index) => (
          <div key={`${index}-${multiple}`} className="flex items-center gap-2">
            <input
              type={multiple ? "checkbox" : "radio"}
              name="correct"
              value={index}
              defaultChecked={row.isCorrect}
              aria-label={`Варіант ${index + 1} правильний`}
            />
            <input
              name={`answer.${index}`}
              defaultValue={row.text}
              maxLength={300}
              aria-label={`Варіант ${index + 1}`}
              placeholder={`Варіант ${index + 1}`}
              className={`${inputClassName} flex-1`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CreateTestForm({ courseId, moduleId }: { courseId: string; moduleId: string }) {
  const [state, formAction, isPending] = useActionState(createTestAction, INITIAL_ADMIN_FORM_STATE);
  const submitted = state.status === "error" ? state.values : undefined;
  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="moduleId" value={moduleId} />
      <FormMessage state={state} />
      <label className="block text-sm">
        <span className="font-medium">Назва тесту</span>
        <input name="title" defaultValue={submitted?.title ?? ""} maxLength={200} className={`${inputClassName} mt-1 block w-full`} />
      </label>
      <p className="text-sm font-medium">Перше питання</p>
      <QuestionFields key={JSON.stringify(submitted ?? {})} initial={fromValues(submitted) ?? EMPTY_QUESTION} idPrefix="new-test" />
      <button type="submit" disabled={isPending} className={primaryButtonClassName}>
        Створити тест
      </button>
    </form>
  );
}

export function TestTitleForm({ courseId, testId, title }: { courseId: string; testId: string; title: string }) {
  const [state, formAction, isPending] = useActionState(renameTestAction, INITIAL_ADMIN_FORM_STATE);
  return (
    <form action={formAction} className="space-y-1">
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="testId" value={testId} />
      <div className="flex flex-wrap items-center gap-2">
        <input
          name="title"
          aria-label="Назва тесту"
          defaultValue={state.status === "error" ? (state.values?.title ?? title) : title}
          maxLength={200}
          className={`${inputClassName} w-80 max-w-full font-medium`}
        />
        <button type="submit" disabled={isPending} className={secondaryButtonClassName}>
          Перейменувати
        </button>
      </div>
      <FormMessage state={state} />
    </form>
  );
}

export function QuestionForm({
  courseId,
  testId,
  question,
}: {
  courseId: string;
  testId: string;
  question?: QuestionValue & { id: string };
}) {
  const [state, formAction, isPending] = useActionState(saveQuestionAction, INITIAL_ADMIN_FORM_STATE);
  const submitted = state.status === "error" ? state.values : undefined;
  const initial = fromValues(submitted) ?? question ?? EMPTY_QUESTION;
  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="testId" value={testId} />
      {question && <input type="hidden" name="questionId" value={question.id} />}
      <FormMessage state={state} />
      <QuestionFields
        key={JSON.stringify([state.status, submitted ?? question ?? null])}
        initial={initial}
        idPrefix={question ? `q-${question.id}` : "new-question"}
      />
      <button type="submit" disabled={isPending} className={question ? secondaryButtonClassName : primaryButtonClassName}>
        {question ? "Зберегти питання" : "Додати питання"}
      </button>
    </form>
  );
}

export function AssignmentForm({
  courseId,
  lessonId,
  assignment,
}: {
  courseId: string;
  lessonId: string;
  assignment?: { id: string; taskText: string };
}) {
  const [state, formAction, isPending] = useActionState(saveAssignmentAction, INITIAL_ADMIN_FORM_STATE);
  const submitted = state.status === "error" ? state.values : undefined;
  return (
    <form action={formAction} noValidate className="space-y-2">
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="lessonId" value={lessonId} />
      {assignment && <input type="hidden" name="assignmentId" value={assignment.id} />}
      <FormMessage state={state} />
      <TextArea
        label={assignment ? "Текст завдання" : "Нове практичне завдання"}
        name="taskText"
        id={assignment ? `assignment-${assignment.id}` : "assignment-new"}
        rows={4}
        maxLength={5000}
        defaultValue={submitted?.taskText ?? assignment?.taskText ?? ""}
        error={state.fieldErrors?.taskText}
      />
      <button type="submit" disabled={isPending} className={assignment ? secondaryButtonClassName : primaryButtonClassName}>
        {assignment ? "Зберегти завдання" : "Додати завдання"}
      </button>
    </form>
  );
}
