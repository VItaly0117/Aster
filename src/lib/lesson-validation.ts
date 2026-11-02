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
    return { ok: false, message: "Enter a module title" };
  }
  if (title.length > TITLE_MAX) {
    return { ok: false, message: `The title can be up to ${TITLE_MAX} characters` };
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
    title: requiredText("the lesson title", 1, TITLE_MAX).transform((value) => value.replace(/\s+/g, " ")),
    contentType: z.enum(LESSON_CONTENT_TYPES, { error: "Choose a lesson type from the list" }),
    content: z.unknown().transform((value) => (typeof value === "string" ? value.trim() : "")),
  })
  .superRefine((data, context) => {
    const issue = (message: string) => context.addIssue({ code: "custom", path: ["content"], message });
    if (data.contentType === "TEXT") {
      if (data.content === "") {
        issue("The lesson text cannot be empty");
      } else if (data.content.length > TEXT_MAX) {
        issue(`The lesson text can be up to ${TEXT_MAX} characters`);
      }
    } else if (data.contentType === "VIDEO") {
      if (getYouTubeEmbedUrl(data.content) === null) {
        issue("Enter a YouTube video link (youtube.com/watch?v=… or youtu.be/…)");
      }
    } else if (!isHttpsUrl(data.content)) {
      issue("Enter a presentation link that starts with https://");
    }
  });

export type LessonFormData = z.infer<typeof lessonSchema>;

export function validateLessonForm(input: Record<string, unknown>): ValidationResult<LessonFormData> {
  return validateInput(lessonSchema, input);
}

const materialSchema = z.object({
  title: requiredText("the material title", 1, TITLE_MAX),
  fileUrl: optionalHttpUrl().pipe(z.string({ error: "Enter a link to the material (http:// or https://)" })),
  fileType: z
    .unknown()
    .transform((value) => (typeof value === "string" ? value.trim().toUpperCase() : ""))
    .pipe(z.string().max(20, { error: "The type can be up to 20 characters" }))
    .transform((value) => (value === "" ? null : value)),
});

export type MaterialFormData = z.infer<typeof materialSchema>;

export function validateMaterialForm(input: Record<string, unknown>): ValidationResult<MaterialFormData> {
  return validateInput(materialSchema, input);
}
