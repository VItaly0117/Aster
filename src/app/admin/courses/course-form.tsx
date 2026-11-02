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
  { value: "BEGINNER", label: "Beginner" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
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
      <TextInput label="Title" name="title" defaultValue={value("title", course.title)} maxLength={200} error={errors.title} />
      <TextArea label="Short description" name="shortDescription" rows={2} defaultValue={value("shortDescription", course.shortDescription)} maxLength={300} error={errors.shortDescription} hint="10–300 characters, shown in the catalog" />
      <TextArea label="Full description" name="fullDescription" rows={6} defaultValue={value("fullDescription", course.fullDescription)} error={errors.fullDescription} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Category"
          name="categoryId"
          defaultValue={value("categoryId", course.categoryId ?? "")}
          error={errors.categoryId}
          options={[{ value: "", label: "— no category —" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
        />
        <Select
          label="Instructor"
          name="instructorId"
          defaultValue={value("instructorId", course.instructorId ?? "")}
          error={errors.instructorId}
          options={[{ value: "", label: "— no instructor —" }, ...instructors.map((i) => ({ value: i.id, label: i.fullName }))]}
        />
        <Select label="Level" name="level" defaultValue={value("level", course.level)} error={errors.level} options={LEVEL_OPTIONS} />
        <TextInput label="Duration, hours" name="durationHours" inputMode="numeric" defaultValue={value("durationHours", String(course.durationHours))} error={errors.durationHours} />
        <TextInput label="Price, UAH" name="price" inputMode="numeric" defaultValue={value("price", String(course.price))} error={errors.price} hint="0 = free course" />
        <TextInput
          label="Discount price, UAH"
          name="discountPrice"
          inputMode="numeric"
          defaultValue={value("discountPrice", course.discountPrice === null ? "" : String(course.discountPrice))}
          error={errors.discountPrice}
          hint="Leave empty for no discount"
        />
      </div>
      <TextArea
        label="What you will learn"
        name="learningOutcomes"
        rows={4}
        defaultValue={value("learningOutcomes", course.learningOutcomes.join("\n"))}
        error={errors.learningOutcomes}
        hint="One outcome per line, up to 20"
      />
      <TextInput label="Cover image (URL)" name="imageUrl" type="url" placeholder="https://..." defaultValue={value("imageUrl", course.imageUrl ?? "")} error={errors.imageUrl} />
      <button type="submit" disabled={isPending} className={primaryButtonClassName}>
        {isPending ? "Saving..." : course.id ? "Save" : "Create course"}
      </button>
    </form>
  );
}
