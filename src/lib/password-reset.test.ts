import { describe, expect, it } from "vitest";
import {
  RESET_TOKEN_TTL_MS,
  generateResetToken,
  hashResetToken,
  isResetTokenValid,
  resetTokenExpiresAt,
} from "./password-reset";

// Тести — специфікація для спрощеного відновлення пароля (Епік 1, docs/07-task-backlog.md).

const now = new Date("2026-09-29T12:00:00.000Z");

describe("isResetTokenValid", () => {
  it("accepts a token that expires in the future", () => {
    expect(isResetTokenValid(new Date("2026-09-29T12:30:00.000Z"), now)).toBe(true);
  });

  it("rejects a token that has already expired", () => {
    expect(isResetTokenValid(new Date("2026-09-29T11:59:59.999Z"), now)).toBe(false);
  });

  it("rejects a token exactly at its expiry moment", () => {
    expect(isResetTokenValid(new Date(now.getTime()), now)).toBe(false);
  });

  it("accepts a token one millisecond before expiry", () => {
    expect(isResetTokenValid(new Date(now.getTime() + 1), now)).toBe(true);
  });
});

describe("resetTokenExpiresAt", () => {
  it("sets expiry one TTL after now", () => {
    expect(resetTokenExpiresAt(now).getTime() - now.getTime()).toBe(RESET_TOKEN_TTL_MS);
  });

  it("produces a token that is valid right after issue and invalid after the TTL", () => {
    const expiresAt = resetTokenExpiresAt(now);
    expect(isResetTokenValid(expiresAt, now)).toBe(true);
    expect(isResetTokenValid(expiresAt, new Date(now.getTime() + RESET_TOKEN_TTL_MS))).toBe(false);
  });
});

describe("generateResetToken", () => {
  it("returns a URL-safe string", () => {
    expect(generateResetToken()).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("returns a 256-bit token (43 base64url characters)", () => {
    expect(generateResetToken()).toHaveLength(43);
  });

  it("returns a different token on each call", () => {
    expect(generateResetToken()).not.toBe(generateResetToken());
  });
});

describe("hashResetToken", () => {
  it("is deterministic so the stored hash can be looked up", () => {
    expect(hashResetToken("abc")).toBe(hashResetToken("abc"));
  });

  it("does not store the raw token", () => {
    const token = generateResetToken();
    expect(hashResetToken(token)).not.toContain(token);
  });

  it("produces a SHA-256 hex digest", () => {
    expect(hashResetToken("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });
});
