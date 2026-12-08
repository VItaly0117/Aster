import { z } from "zod";
import "./zod-config";
import { validateInput, type ValidationResult } from "./auth-validation";
import { integerField, optionalImageUrl, optionalId, requiredText } from "./form-fields";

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
    title: requiredText("the course title", 3, 200),
    shortDescription: requiredText("the short description", 10, 300),
    fullDescription: requiredText("the full description", 20, 10_000),
    categoryId: optionalId,
    instructorId: optionalId,
    level: z.enum(COURSE_LEVELS, { error: "Choose a level from the list" }),
    durationHours: integerField("Duration", 0, 10_000),
    price: integerField("Price", 0, MAX_PRICE),
    discountPrice: z
      .unknown()
      .transform((value): unknown => (typeof value === "string" && value.trim() !== "" ? value : null))
      .pipe(z.union([z.null(), integerField("Discount price", 0, MAX_PRICE)])),
    learningOutcomes: z
      .unknown()
      .transform(parseLearningOutcomes)
      .pipe(
        z
          .array(z.string().max(MAX_OUTCOME_LENGTH, { error: `Each outcome can be up to ${MAX_OUTCOME_LENGTH} characters` }))
          .max(MAX_OUTCOMES, { error: `At most ${MAX_OUTCOMES} learning outcomes` }),
      ),
    imageUrl: optionalImageUrl(),
  })
  .superRefine((data, context) => {
    if (data.discountPrice === null) {
      return;
    }
    if (data.price === 0) {
      context.addIssue({ code: "custom", path: ["discountPrice"], message: "A free course cannot have a discount" });
    } else if (data.discountPrice >= data.price) {
      context.addIssue({
        code: "custom",
        path: ["discountPrice"],
        message: "The discount price must be lower than the regular price",
      });
    }
  })
  .transform((data) => ({ ...data, isDiscounted: data.discountPrice !== null }));

export type CourseFormData = z.infer<typeof courseSchema>;

export function validateCourseForm(input: Record<string, unknown>): ValidationResult<CourseFormData> {
  return validateInput(courseSchema, input);
}
