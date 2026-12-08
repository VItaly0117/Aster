import { z } from "zod";
import "./zod-config";
import { validateInput, type ValidationResult } from "./auth-validation";
import { optionalImageUrl, requiredText } from "./form-fields";

// Валідація картки викладача в адмінці (Епік 14).

const instructorSchema = z.object({
  fullName: requiredText("the instructor name", 2, 150).transform((value) => value.replace(/\s+/g, " ")),
  bio: z
    .unknown()
    .transform((value) => (typeof value === "string" ? value.trim() : ""))
    .pipe(z.string().max(2000, { error: "The biography can be up to 2,000 characters" }))
    .transform((value) => (value === "" ? null : value)),
  photoUrl: optionalImageUrl(),
});

export type InstructorFormData = z.infer<typeof instructorSchema>;

export function validateInstructorForm(input: Record<string, unknown>): ValidationResult<InstructorFormData> {
  return validateInput(instructorSchema, input);
}
