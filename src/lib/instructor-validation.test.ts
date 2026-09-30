import { describe, expect, it } from "vitest";
import { validateInstructorForm } from "./instructor-validation";

// Тести — специфікація довідника викладачів в адмінці (Епік 14).

describe("validateInstructorForm", () => {
  it("accepts a full instructor", () => {
    expect(
      validateInstructorForm({ fullName: "  Олена  Ковальчук ", bio: " Ментор ", photoUrl: "https://example.com/o.jpg" }),
    ).toEqual({
      success: true,
      data: { fullName: "Олена Ковальчук", bio: "Ментор", photoUrl: "https://example.com/o.jpg" },
    });
  });

  it("treats empty bio and photo as null", () => {
    const result = validateInstructorForm({ fullName: "Іван Петренко", bio: "  ", photoUrl: "" });
    expect(result.success && [result.data.bio, result.data.photoUrl]).toEqual([null, null]);
  });

  it("requires a full name of at least 2 characters", () => {
    expect(validateInstructorForm({ fullName: " " })).toMatchObject({ success: false, fieldErrors: { fullName: expect.any(String) } });
    expect(validateInstructorForm({ fullName: "I" })).toMatchObject({ success: false });
  });

  it("rejects a non-http(s) photo URL", () => {
    expect(validateInstructorForm({ fullName: "Іван Петренко", photoUrl: "javascript:alert(1)" })).toMatchObject({
      success: false,
      fieldErrors: { photoUrl: expect.any(String) },
    });
  });

  it("limits the bio length", () => {
    expect(validateInstructorForm({ fullName: "Іван Петренко", bio: "x".repeat(2001) }).success).toBe(false);
  });
});
