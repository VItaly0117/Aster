import { z } from "zod";
import "./zod-config";
import { validateInput, type ValidationResult } from "./auth-validation";
import { optionalHttpUrl, requiredText } from "./form-fields";
import { getYouTubeEmbedUrl } from "./video";

// Валідація модулів, уроків і матеріалів в адмінці (Епік 14, частина 2). Для VIDEO посилання
// перевіряємо тим самим getYouTubeEmbedUrl, яким сторінка уроку будує iframe, — збережене
// відео гарантовано відобразиться.

export const LESSON_CONTENT_TYPES = ["VIDEO", "TEXT", "PRESENTATION"] as const;
const TITLE_MAX = 200;
const TEXT_MAX = 50_000;

export function validateModuleTitle(value: unknown): { ok: true; title: string } | { ok: false; message: string } {
  const title = typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  if (title === "") {
    return { ok: false, message: "Вкажіть назву модуля" };
  }
  if (title.length > TITLE_MAX) {
    return { ok: false, message: `Назва — до ${TITLE_MAX} символів` };
  }
  return { ok: true, title };
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

const lessonSchema = z
  .object({
    title: requiredText("назву уроку", 1, TITLE_MAX).transform((value) => value.replace(/\s+/g, " ")),
    contentType: z.enum(LESSON_CONTENT_TYPES, { error: "Оберіть тип уроку зі списку" }),
    content: z.unknown().transform((value) => (typeof value === "string" ? value.trim() : "")),
  })
  .superRefine((data, context) => {
    const issue = (message: string) => context.addIssue({ code: "custom", path: ["content"], message });
    if (data.contentType === "TEXT") {
      if (data.content === "") {
        issue("Текст уроку не може бути порожнім");
      } else if (data.content.length > TEXT_MAX) {
        issue(`Текст уроку — до ${TEXT_MAX} символів`);
      }
    } else if (data.contentType === "VIDEO") {
      if (getYouTubeEmbedUrl(data.content) === null) {
        issue("Вкажіть посилання на відео YouTube (youtube.com/watch?v=… або youtu.be/…)");
      }
    } else if (!isHttpsUrl(data.content)) {
      issue("Вкажіть посилання на презентацію, що починається з https://");
    }
  });

export type LessonFormData = z.infer<typeof lessonSchema>;

export function validateLessonForm(input: Record<string, unknown>): ValidationResult<LessonFormData> {
  return validateInput(lessonSchema, input);
}

const materialSchema = z.object({
  title: requiredText("назву матеріалу", 1, TITLE_MAX),
  fileUrl: optionalHttpUrl().pipe(z.string({ error: "Вкажіть посилання на матеріал (http:// або https://)" })),
  fileType: z
    .unknown()
    .transform((value) => (typeof value === "string" ? value.trim().toUpperCase() : ""))
    .pipe(z.string().max(20, { error: "Тип — до 20 символів" }))
    .transform((value) => (value === "" ? null : value)),
});

export type MaterialFormData = z.infer<typeof materialSchema>;

export function validateMaterialForm(input: Record<string, unknown>): ValidationResult<MaterialFormData> {
  return validateInput(materialSchema, input);
}
