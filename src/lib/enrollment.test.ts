import { describe, expect, it } from "vitest";
import { canEnroll } from "./enrollment";

describe("canEnroll", () => {
  it("allows a published free course for an unblocked user", () => {
    const result = canEnroll({
      isPublished: true,
      price: 0,
      alreadyEnrolled: false,
      isBlocked: false,
    });

    expect(result).toEqual({ ok: true });
  });

  it("rejects an unpublished course", () => {
    const result = canEnroll({
      isPublished: false,
      price: 0,
      alreadyEnrolled: false,
      isBlocked: false,
    });

    expect(result).toEqual({ ok: false, reason: "not_published" });
  });

  it("rejects an existing enrollment", () => {
    const result = canEnroll({
      isPublished: true,
      price: 0,
      alreadyEnrolled: true,
      isBlocked: false,
    });

    expect(result).toEqual({ ok: false, reason: "already_enrolled" });
  });

  it("rejects a blocked user", () => {
    const result = canEnroll({
      isPublished: true,
      price: 0,
      alreadyEnrolled: false,
      isBlocked: true,
    });

    expect(result).toEqual({ ok: false, reason: "blocked" });
  });

  it("requires payment for a paid course", () => {
    const result = canEnroll({
      isPublished: true,
      price: 10,
      alreadyEnrolled: false,
      isBlocked: false,
    });

    expect(result).toEqual({ ok: false, reason: "payment_required" });
  });

  it("prioritizes not_published over every other failure", () => {
    const result = canEnroll({
      isPublished: false,
      price: 99,
      alreadyEnrolled: true,
      isBlocked: true,
    });

    expect(result).toEqual({ ok: false, reason: "not_published" });
  });

  it("prioritizes already_enrolled over blocked", () => {
    const result = canEnroll({
      isPublished: true,
      price: 0,
      alreadyEnrolled: true,
      isBlocked: true,
    });

    expect(result).toEqual({ ok: false, reason: "already_enrolled" });
  });

  it("prioritizes already_enrolled over payment_required", () => {
    const result = canEnroll({
      isPublished: true,
      price: 99,
      alreadyEnrolled: true,
      isBlocked: false,
    });

    expect(result).toEqual({ ok: false, reason: "already_enrolled" });
  });

  it("prioritizes blocked over payment_required", () => {
    const result = canEnroll({
      isPublished: true,
      price: 15,
      alreadyEnrolled: false,
      isBlocked: true,
    });

    expect(result).toEqual({ ok: false, reason: "blocked" });
  });
});
