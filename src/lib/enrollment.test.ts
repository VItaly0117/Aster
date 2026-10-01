import { describe, expect, it } from "vitest";
import { canEnroll } from "./enrollment";

describe("canEnroll", () => {
  it("allows explicit demo payment for a published paid course", () => {
    expect(canEnroll({ isPublished: true, price: 99, alreadyEnrolled: false, isBlocked: false, demoPayment: true })).toEqual({ ok: true });
  });
  it("does not treat demo payment as permission to bypass restrictions", () => {
    const input = { isPublished: true, price: 99, alreadyEnrolled: false, isBlocked: false, demoPayment: true };
    expect(canEnroll({ ...input, isBlocked: true })).toEqual({ ok: false, reason: "blocked" });
    expect(canEnroll({ ...input, isPublished: false })).toEqual({ ok: false, reason: "not_published" });
    expect(canEnroll({ ...input, alreadyEnrolled: true })).toEqual({ ok: false, reason: "already_enrolled" });
    expect(canEnroll({ ...input, demoPayment: false })).toEqual({ ok: false, reason: "payment_required" });
  });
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
