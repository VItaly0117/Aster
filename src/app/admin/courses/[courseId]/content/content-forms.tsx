"use client";

import { useActionState, useState } from "react";
import {
  dangerButtonClassName,
  FormMessage,
  primaryButtonClassName,
  secondaryButtonClassName,
  Select,
  TextArea,
  TextInput,
} from "@/components/admin/fields";
import { INITIAL_ADMIN_FORM_STATE } from "@/lib/admin-form-state";
import {
  addMaterialAction,
  addModuleAction,
  deleteLessonAction,
  deleteModuleAction,
  renameModuleAction,
  saveLessonAction,
} from "./actions";

const inlineInputClassName = "rounded-control border border-line-strong px-3 py-1.5 text-sm";

export function AddModuleForm({ courseId }: { courseId: string }) {
  const [state, formAction, isPending] = useActionState(addModuleAction, INITIAL_ADMIN_FORM_STATE);
  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="courseId" value={courseId} />
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col text-sm">
          <span className="mb-1 font-medium">Новий модуль</span>
          <input
            name="title"
            maxLength={200}
            defaultValue={state.status === "error" ? state.values?.title : ""}
            className={`${inlineInputClassName} w-72 max-w-full`}
          />
        </label>
        <button type="submit" disabled={isPending} className={primaryButtonClassName}>
          Додати модуль
        </button>
      </div>
      <FormMessage state={state} />
    </form>
  );
}

export function RenameModuleForm({ courseId, moduleId, title }: { courseId: string; moduleId: string; title: string }) {
  const [state, formAction, isPending] = useActionState(renameModuleAction, INITIAL_ADMIN_FORM_STATE);
  return (
    <form action={formAction} className="flex flex-col gap-1">
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="moduleId" value={moduleId} />
      <div className="flex flex-wrap items-center gap-2">
        <input
          name="title"
          aria-label="Назва модуля"
          maxLength={200}
          defaultValue={state.status === "error" ? (state.values?.title ?? title) : title}
          className={`${inlineInputClassName} w-72 max-w-full font-medium`}
        />
        <button type="submit" disabled={isPending} className={secondaryButtonClassName}>
          Перейменувати
        </button>
      </div>
      {state.status === "error" && <span role="alert" className="text-xs text-danger">{state.message}</span>}
    </form>
  );
}

const CONTENT_TYPE_OPTIONS = [
  { value: "TEXT", label: "Текст" },
  { value: "VIDEO", label: "Відео (YouTube)" },
  { value: "PRESENTATION", label: "Презентація (https-посилання)" },
];

const CONTENT_HINTS: Record<string, string> = {
  TEXT: "Текст уроку; абзаци розділяйте порожнім рядком.",
  VIDEO: "Посилання youtube.com/watch?v=… або youtu.be/…",
  PRESENTATION: "Посилання на презентацію (Google Slides, PDF тощо), лише https://",
};

export function LessonForm({
  courseId,
  moduleId,
  lesson,
}: {
  courseId: string;
  moduleId?: string;
  lesson?: { id: string; title: string; contentType: string; content: string };
}) {
  const [state, formAction, isPending] = useActionState(saveLessonAction, INITIAL_ADMIN_FORM_STATE);
  const errors = state.fieldErrors ?? {};
  const submitted = state.status === "error" ? state.values : undefined;
  const initialType = submitted?.contentType ?? lesson?.contentType ?? "TEXT";
  // Select неконтрольований (defaultValue): React 19 після Server Action робить form.reset(),
  // і контрольований select у DOM «відскочив» би до першої опції, розійшовшись зі станом —
  // урок-відео зберігся б як TEXT. Стан лише вирішує, яке поле вмісту показати.
  const [contentType, setContentType] = useState(initialType);

  return (
    <form action={formAction} noValidate className="space-y-4">
      <input type="hidden" name="courseId" value={courseId} />
      {moduleId && <input type="hidden" name="moduleId" value={moduleId} />}
      {lesson && <input type="hidden" name="lessonId" value={lesson.id} />}
      <FormMessage state={state} />
      <TextInput label="Назва уроку" name="title" maxLength={200} defaultValue={submitted?.title ?? lesson?.title ?? ""} error={errors.title} />
      <Select
        label="Тип уроку"
        name="contentType"
        key={`${state.status}-${initialType}`}
        defaultValue={initialType}
        onChange={(event) => setContentType(event.target.value)}
        options={CONTENT_TYPE_OPTIONS}
        error={errors.contentType}
      />
      {contentType === "TEXT" ? (
        <TextArea
          label="Текст уроку"
          name="content"
          rows={12}
          defaultValue={submitted?.content ?? lesson?.content ?? ""}
          error={errors.content}
          hint={CONTENT_HINTS.TEXT}
        />
      ) : (
        <TextInput
          label={contentType === "VIDEO" ? "Посилання на відео" : "Посилання на презентацію"}
          name="content"
          type="url"
          placeholder="https://..."
          defaultValue={submitted?.content ?? lesson?.content ?? ""}
          error={errors.content}
          hint={CONTENT_HINTS[contentType]}
        />
      )}
      <button type="submit" disabled={isPending} className={primaryButtonClassName}>
        {isPending ? "Збереження..." : lesson ? "Зберегти урок" : "Створити урок"}
      </button>
    </form>
  );
}

export function AddMaterialForm({ courseId, lessonId }: { courseId: string; lessonId: string }) {
  const [state, formAction, isPending] = useActionState(addMaterialAction, INITIAL_ADMIN_FORM_STATE);
  const errors = state.fieldErrors ?? {};
  const submitted = state.status === "error" ? state.values : undefined;
  return (
    <form action={formAction} noValidate className="space-y-3">
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="lessonId" value={lessonId} />
      <FormMessage state={state} />
      <div className="grid gap-3 sm:grid-cols-[2fr_3fr_1fr]">
        <TextInput label="Назва" name="title" id="material-title" defaultValue={submitted?.title ?? ""} error={errors.title} />
        <TextInput label="Посилання" name="fileUrl" id="material-url" type="url" placeholder="https://..." defaultValue={submitted?.fileUrl ?? ""} error={errors.fileUrl} />
        <TextInput label="Тип (PDF…)" name="fileType" id="material-type" defaultValue={submitted?.fileType ?? ""} error={errors.fileType} />
      </div>
      <button type="submit" disabled={isPending} className={secondaryButtonClassName}>
        Додати матеріал
      </button>
    </form>
  );
}

export function ConfirmDeleteForm({
  kind,
  courseId,
  id,
}: {
  kind: "module" | "lesson";
  courseId: string;
  id: string;
}) {
  const [state, formAction, isPending] = useActionState(
    kind === "module" ? deleteModuleAction : deleteLessonAction,
    INITIAL_ADMIN_FORM_STATE,
  );
  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name={kind === "module" ? "moduleId" : "lessonId"} value={id} />
      <FormMessage state={state} />
      <button type="submit" disabled={isPending} className={dangerButtonClassName}>
        {isPending ? "Видалення..." : kind === "module" ? "Так, видалити модуль" : "Так, видалити урок"}
      </button>
    </form>
  );
}
