"use client";

import { useActionState } from "react";
import { FormMessage, primaryButtonClassName, Select, TextArea, TextInput } from "@/components/admin/fields";
import { INITIAL_ADMIN_FORM_STATE } from "@/lib/admin-form-state";
import { saveCourse } from "./actions";

export interface CourseFormValues {
  id?: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  categoryId: string | null;
  instructorId: string | null;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  durationHours: number;
  price: number;
  discountPrice: number | null;
  learningOutcomes: string[];
  imageUrl: string | null;
}

export const EMPTY_COURSE: CourseFormValues = {
  title: "",
  shortDescription: "",
  fullDescription: "",
  categoryId: null,
  instructorId: null,
  level: "BEGINNER",
  durationHours: 0,
  price: 0,
  discountPrice: null,
  learningOutcomes: [],
  imageUrl: null,
};

const LEVEL_OPTIONS = [
  { value: "BEGINNER", label: "Початковий" },
  { value: "INTERMEDIATE", label: "Середній" },
  { value: "ADVANCED", label: "Просунутий" },
];

export function CourseForm({
  course,
  categories,
  instructors,
}: {
  course: CourseFormValues;
  categories: { id: string; name: string }[];
  instructors: { id: string; fullName: string }[];
}) {
  const [state, formAction, isPending] = useActionState(saveCourse, INITIAL_ADMIN_FORM_STATE);
  const errors = state.fieldErrors ?? {};
  // Після помилки показуємо те, що користувач ввів, а не початкові значення курсу.
  const submitted = state.status === "error" ? state.values : undefined;
  const value = (field: string, initial: string) => submitted?.[field] ?? initial;

  return (
    <form action={formAction} noValidate className="space-y-4">
      {course.id && <input type="hidden" name="courseId" value={course.id} />}
      <FormMessage state={state} />
      <TextInput label="Назва" name="title" defaultValue={value("title", course.title)} maxLength={200} error={errors.title} />
      <TextArea label="Короткий опис" name="shortDescription" rows={2} defaultValue={value("shortDescription", course.shortDescription)} maxLength={300} error={errors.shortDescription} hint="10–300 символів, показується в каталозі" />
      <TextArea label="Повний опис" name="fullDescription" rows={6} defaultValue={value("fullDescription", course.fullDescription)} error={errors.fullDescription} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Категорія"
          name="categoryId"
          defaultValue={value("categoryId", course.categoryId ?? "")}
          error={errors.categoryId}
          options={[{ value: "", label: "— без категорії —" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
        />
        <Select
          label="Викладач"
          name="instructorId"
          defaultValue={value("instructorId", course.instructorId ?? "")}
          error={errors.instructorId}
          options={[{ value: "", label: "— без викладача —" }, ...instructors.map((i) => ({ value: i.id, label: i.fullName }))]}
        />
        <Select label="Рівень" name="level" defaultValue={value("level", course.level)} error={errors.level} options={LEVEL_OPTIONS} />
        <TextInput label="Тривалість, год" name="durationHours" inputMode="numeric" defaultValue={value("durationHours", String(course.durationHours))} error={errors.durationHours} />
        <TextInput label="Ціна, грн" name="price" inputMode="numeric" defaultValue={value("price", String(course.price))} error={errors.price} hint="0 — безкоштовний курс" />
        <TextInput
          label="Ціна зі знижкою, грн"
          name="discountPrice"
          inputMode="numeric"
          defaultValue={value("discountPrice", course.discountPrice === null ? "" : String(course.discountPrice))}
          error={errors.discountPrice}
          hint="Порожньо — без знижки"
        />
      </div>
      <TextArea
        label="Чого навчиться студент"
        name="learningOutcomes"
        rows={4}
        defaultValue={value("learningOutcomes", course.learningOutcomes.join("\n"))}
        error={errors.learningOutcomes}
        hint="Кожен результат з нового рядка, до 20"
      />
      <TextInput label="Обкладинка (URL)" name="imageUrl" type="url" placeholder="https://..." defaultValue={value("imageUrl", course.imageUrl ?? "")} error={errors.imageUrl} />
      <button type="submit" disabled={isPending} className={primaryButtonClassName}>
        {isPending ? "Збереження..." : course.id ? "Зберегти" : "Створити курс"}
      </button>
    </form>
  );
}
