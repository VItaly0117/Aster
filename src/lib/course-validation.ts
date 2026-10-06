import { z } from "zod";
import "./zod-config";
import { validateInput, type ValidationResult } from "./auth-validation";
import { integerField, optionalHttpUrl, optionalId, requiredText } from "./form-fields";

// Валідація форми курсу в адмінці (Епік 14). Сервер (Server Action) викликає її завжди —
// перевірки в браузері лише для зручності.

export const COURSE_LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;
const MAX_PRICE = 1_000_000;
const MAX_OUTCOMES = 20;
const MAX_OUTCOME_LENGTH = 200;

/** Textarea "one outcome per line" -> trimmed, non-empty, case-insensitively unique lines. */
export function parseLearningOutcomes(value: unknown): string[] {
  if (typeof value !== "string") {
    return [];
  }
  const seen = new Set<string>();
  const outcomes: string[] = [];
  for (const line of value.split(/\r?\n/)) {
    const trimmed = line.trim();
    const key = trimmed.toLowerCase();
    if (trimmed !== "" && !seen.has(key)) {
      seen.add(key);
      outcomes.push(trimmed);
    }
  }
  return outcomes;
}

const courseSchema = z
  .object({
    title: requiredText("назву курсу", 3, 200),
    shortDescription: requiredText("короткий опис", 10, 300),
    fullDescription: requiredText("повний опис", 20, 10_000),
    categoryId: optionalId,
    instructorId: optionalId,
    level: z.enum(COURSE_LEVELS, { error: "Оберіть рівень зі списку" }),
    durationHours: integerField("Тривалість", 0, 10_000),
    price: integerField("Ціна", 0, MAX_PRICE),
    discountPrice: z
      .unknown()
      .transform((value): unknown => (typeof value === "string" && value.trim() !== "" ? value : null))
      .pipe(z.union([z.null(), integerField("Ціна зі знижкою", 0, MAX_PRICE)])),
    learningOutcomes: z
      .unknown()
      .transform(parseLearningOutcomes)
      .pipe(
        z
          .array(z.string().max(MAX_OUTCOME_LENGTH, { error: `Кожен результат — до ${MAX_OUTCOME_LENGTH} символів` }))
          .max(MAX_OUTCOMES, { error: `Не більше ${MAX_OUTCOMES} результатів навчання` }),
      ),
    imageUrl: optionalHttpUrl(),
  })
  .superRefine((data, context) => {
    if (data.discountPrice === null) {
      return;
    }
    if (data.price === 0) {
      context.addIssue({ code: "custom", path: ["discountPrice"], message: "Безкоштовний курс не може мати знижку" });
    } else if (data.discountPrice >= data.price) {
      context.addIssue({
        code: "custom",
        path: ["discountPrice"],
        message: "Ціна зі знижкою має бути меншою за звичайну ціну",
      });
    }
  })
  .transform((data) => ({ ...data, isDiscounted: data.discountPrice !== null }));

export type CourseFormData = z.infer<typeof courseSchema>;

export function validateCourseForm(input: Record<string, unknown>): ValidationResult<CourseFormData> {
  return validateInput(courseSchema, input);
}
