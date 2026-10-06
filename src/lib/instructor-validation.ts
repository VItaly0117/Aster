import { z } from "zod";
import "./zod-config";
import { validateInput, type ValidationResult } from "./auth-validation";
import { optionalHttpUrl, requiredText } from "./form-fields";

// Валідація картки викладача в адмінці (Епік 14).

const instructorSchema = z.object({
  fullName: requiredText("ім'я викладача", 2, 150).transform((value) => value.replace(/\s+/g, " ")),
  bio: z
    .unknown()
    .transform((value) => (typeof value === "string" ? value.trim() : ""))
    .pipe(z.string().max(2000, { error: "Біографія — до 2000 символів" }))
    .transform((value) => (value === "" ? null : value)),
  photoUrl: optionalHttpUrl(),
});

export type InstructorFormData = z.infer<typeof instructorSchema>;

export function validateInstructorForm(input: Record<string, unknown>): ValidationResult<InstructorFormData> {
  return validateInput(instructorSchema, input);
}
