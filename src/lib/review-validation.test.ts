import { describe, expect, it } from "vitest";
import { validateReview } from "./review-validation";
describe("validateReview", () => {
  it("accepts integer stars and trims text", () => expect(validateReview({ rating: "5", text: " Добре " })).toEqual({ ok: true, value: { rating: 5, text: "Добре" } }));
  it("allows an empty optional text", () => expect(validateReview({ rating: "1", text: "" }).ok).toBe(true));
  it("rejects invalid stars", () => { for (const rating of ["0", "6", "2.5", "", "NaN", null, {}, "Infinity"]) expect(validateReview({ rating, text: "" }).ok).toBe(false); });
  it("requires text to be a string", () => expect(validateReview({ rating: "3", text: {} }).ok).toBe(false));
  it("enforces 2000 characters after trimming", () => {
    expect(validateReview({ rating: "3", text: "x".repeat(2000) }).ok).toBe(true);
    expect(validateReview({ rating: "3", text: "x".repeat(2001) })).toEqual({ ok: false, reason: "text_too_long" });
  });
});
