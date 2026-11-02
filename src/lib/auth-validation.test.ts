import { describe, expect, it } from "vitest";
import {
  LOGIN_ERROR_CODES,
  loginErrorMessage,
  loginSchema,
  normalizeEmail,
  registerFormSchema,
  resetPasswordFormSchema,
  validateInput,
  validateRegistrationInput,
} from "./auth-validation";

// Тести — специфікація для Епіка 1 "Авторизація і ролі" (docs/07-task-backlog.md).

const validInput = {
  firstName: "Олена",
  lastName: "Коваль",
  email: "olena@example.com",
  password: "Secret123!",
};

describe("normalizeEmail", () => {
  it("lowercases the email", () => {
    expect(normalizeEmail("User@Example.COM")).toBe("user@example.com");
  });

  it("trims surrounding whitespace", () => {
    expect(normalizeEmail("  user@example.com \n")).toBe("user@example.com");
  });

  it("is idempotent", () => {
    const once = normalizeEmail(" Admin@Prometheus-Clone.Local ");
    expect(normalizeEmail(once)).toBe(once);
  });
});

describe("validateRegistrationInput", () => {
  it("accepts valid input", () => {
    const result = validateRegistrationInput(validInput);
    expect(result).toEqual({ success: true, data: validInput });
  });

  it("normalizes the email before storing", () => {
    const result = validateRegistrationInput({ ...validInput, email: "  Olena@Example.COM " });
    expect(result.success && result.data.email).toBe("olena@example.com");
  });

  it("trims first and last name", () => {
    const result = validateRegistrationInput({ ...validInput, firstName: "  Олена ", lastName: " Коваль " });
    expect(result.success && [result.data.firstName, result.data.lastName]).toEqual(["Олена", "Коваль"]);
  });

  it("rejects a password shorter than 8 characters", () => {
    const result = validateRegistrationInput({ ...validInput, password: "Short1!" });
    expect(result).toEqual({
      success: false,
      fieldErrors: { password: "The password must be at least 8 characters long" },
    });
  });

  it("accepts a password of exactly 8 characters", () => {
    expect(validateRegistrationInput({ ...validInput, password: "12345678" }).success).toBe(true);
  });

  it("rejects a password longer than bcrypt's 72-byte limit", () => {
    const result = validateRegistrationInput({ ...validInput, password: "a".repeat(73) });
    expect(result.success).toBe(false);
    expect(!result.success && result.fieldErrors.password).toBe(
      "The password can be at most 72 characters long",
    );
  });

  it("rejects a malformed email", () => {
    const result = validateRegistrationInput({ ...validInput, email: "not-an-email" });
    expect(result).toEqual({ success: false, fieldErrors: { email: "Invalid email format" } });
  });

  it("rejects an empty or whitespace-only first name", () => {
    const result = validateRegistrationInput({ ...validInput, firstName: "   " });
    expect(result).toEqual({ success: false, fieldErrors: { firstName: "Enter your first name" } });
  });

  it("rejects an empty last name", () => {
    const result = validateRegistrationInput({ ...validInput, lastName: "" });
    expect(result).toEqual({ success: false, fieldErrors: { lastName: "Enter your last name" } });
  });

  it("reports errors for every invalid field at once", () => {
    const result = validateRegistrationInput({ firstName: "", lastName: "", email: "x", password: "1" });
    expect(!result.success && Object.keys(result.fieldErrors).sort()).toEqual([
      "email",
      "firstName",
      "lastName",
      "password",
    ]);
  });

  it("rejects missing fields and non-object input instead of throwing", () => {
    expect(validateRegistrationInput({}).success).toBe(false);
    expect(validateRegistrationInput(null).success).toBe(false);
  });

  it("does not let the client choose a role", () => {
    const result = validateRegistrationInput({ ...validInput, role: "ADMIN" });
    expect(result.success && "role" in result.data).toBe(false);
  });
});

describe("registerFormSchema", () => {
  it("accepts matching password confirmation", () => {
    const result = validateInput(registerFormSchema, { ...validInput, confirmPassword: validInput.password });
    expect(result.success).toBe(true);
  });

  it("rejects mismatched password confirmation on the confirmPassword field", () => {
    const result = validateInput(registerFormSchema, { ...validInput, confirmPassword: "Other123!" });
    expect(result).toEqual({ success: false, fieldErrors: { confirmPassword: "Passwords do not match" } });
  });
});

describe("loginSchema", () => {
  it("normalizes the email so login is case-insensitive", () => {
    const result = validateInput(loginSchema, { email: "ADMIN@prometheus-clone.local", password: "x" });
    expect(result.success && result.data.email).toBe("admin@prometheus-clone.local");
  });

  it("does not enforce the minimum password length on login", () => {
    expect(validateInput(loginSchema, { email: "a@b.co", password: "short" }).success).toBe(true);
  });

  it("rejects an empty password", () => {
    const result = validateInput(loginSchema, { email: "a@b.co", password: "" });
    expect(result).toEqual({ success: false, fieldErrors: { password: "Enter your password" } });
  });
});

describe("resetPasswordFormSchema", () => {
  it("requires a token", () => {
    const result = validateInput(resetPasswordFormSchema, {
      token: "",
      password: "NewSecret1",
      confirmPassword: "NewSecret1",
    });
    expect(result).toEqual({ success: false, fieldErrors: { token: "The token is missing" } });
  });

  it("applies the same password rules as registration", () => {
    const result = validateInput(resetPasswordFormSchema, {
      token: "abc",
      password: "short",
      confirmPassword: "short",
    });
    expect(!result.success && result.fieldErrors.password).toBe(
      "The password must be at least 8 characters long",
    );
  });
});

describe("loginErrorMessage", () => {
  it("explains that a blocked account is blocked", () => {
    expect(loginErrorMessage("CredentialsSignin", LOGIN_ERROR_CODES.accountBlocked)).toMatch(/blocked/);
  });

  it("tells the user to wait after too many login attempts", () => {
    expect(loginErrorMessage("CredentialsSignin", LOGIN_ERROR_CODES.tooManyAttempts)).toMatch(/Too many/);
  });

  it("returns a generic message that does not reveal which field was wrong", () => {
    expect(loginErrorMessage("CredentialsSignin", LOGIN_ERROR_CODES.invalidCredentials)).toBe(
      "Incorrect email or password",
    );
    expect(loginErrorMessage(undefined, undefined)).toBe("Incorrect email or password");
  });

  it("does not blame the password when the server failed (e.g. database is down)", () => {
    expect(loginErrorMessage("Configuration", undefined)).toMatch(/server error/);
  });
});
