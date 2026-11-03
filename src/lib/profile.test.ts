import { describe, expect, it } from "vitest";
import { validateInput } from "./auth-validation";
import { changePasswordSchema, profileSchema } from "./profile";

// Тести — специфікація для Епіка 2: редагування особистих даних і зміна пароля.

describe("profileSchema", () => {
  const valid = { firstName: "Олена", lastName: "Коваль", avatarUrl: "https://example.com/a.png" };

  it("accepts valid input", () => {
    expect(validateInput(profileSchema, valid)).toEqual({ success: true, data: valid });
  });

  it("trims names", () => {
    const result = validateInput(profileSchema, { ...valid, firstName: " Олена ", lastName: " Коваль " });
    expect(result.success && [result.data.firstName, result.data.lastName]).toEqual(["Олена", "Коваль"]);
  });

  it("rejects empty names with the same messages as registration", () => {
    expect(validateInput(profileSchema, { ...valid, firstName: "  ", lastName: "" })).toEqual({
      success: false,
      fieldErrors: { firstName: "Enter your first name", lastName: "Enter your last name" },
    });
  });

  it("turns an empty avatar field into null (remove avatar)", () => {
    const result = validateInput(profileSchema, { ...valid, avatarUrl: "   " });
    expect(result.success && result.data.avatarUrl).toBeNull();
  });

  it("treats a missing avatar as null", () => {
    const result = validateInput(profileSchema, { firstName: "A", lastName: "B" });
    expect(result.success && result.data.avatarUrl).toBeNull();
  });

  it("rejects an avatar that is not a URL", () => {
    const result = validateInput(profileSchema, { ...valid, avatarUrl: "not a url" });
    expect(!result.success && Object.keys(result.fieldErrors)).toEqual(["avatarUrl"]);
  });

  it("rejects non-http(s) avatar URLs such as javascript:", () => {
    const result = validateInput(profileSchema, { ...valid, avatarUrl: "javascript:alert(1)" });
    expect(result.success).toBe(false);
  });

  it("ignores an email field (email cannot be changed)", () => {
    const result = validateInput(profileSchema, { ...valid, email: "new@example.com" });
    expect(result.success && "email" in result.data).toBe(false);
  });
});

describe("changePasswordSchema", () => {
  const valid = { currentPassword: "OldSecret1", newPassword: "NewSecret1", confirmPassword: "NewSecret1" };

  it("accepts valid input", () => {
    expect(validateInput(changePasswordSchema, valid).success).toBe(true);
  });

  it("requires the current password", () => {
    expect(validateInput(changePasswordSchema, { ...valid, currentPassword: "" })).toEqual({
      success: false,
      fieldErrors: { currentPassword: "Enter your current password" },
    });
  });

  it("applies the registration password rules to the new password", () => {
    const result = validateInput(changePasswordSchema, { ...valid, newPassword: "short", confirmPassword: "short" });
    expect(!result.success && result.fieldErrors.newPassword).toBe("The password must be at least 8 characters long");
  });

  it("rejects a mismatched confirmation", () => {
    expect(validateInput(changePasswordSchema, { ...valid, confirmPassword: "Other123!" })).toEqual({
      success: false,
      fieldErrors: { confirmPassword: "Passwords do not match" },
    });
  });

  it("rejects a new password equal to the current one", () => {
    const same = { currentPassword: "Secret123", newPassword: "Secret123", confirmPassword: "Secret123" };
    expect(validateInput(changePasswordSchema, same)).toEqual({
      success: false,
      fieldErrors: { newPassword: "The new password must be different from the current one" },
    });
  });
});
