import { describe, it, expect } from "vitest";
import { canEnroll } from "./enrollment";

describe("canEnroll", () => {
    it("should succeed for a published, free course with an unblocked, not-yet-enrolled user", () => {
        const result = canEnroll({
            isPublished: true,
            price: 0,
            alreadyEnrolled: false,
            isBlocked: false
        });
        expect(result).toEqual({ ok: true });
    });

    it("should fail with 'not_published' if the course is not published", () => {
        const result = canEnroll({
            isPublished: false,
            price: 0,
            alreadyEnrolled: false,
            isBlocked: false
        });
        expect(result).toEqual({ ok: false, reason: "not_published" });
    });

    it("should fail with 'already_enrolled' if the user is already enrolled", () => {
        const result = canEnroll({
            isPublished: true,
            price: 0,
            alreadyEnrolled: true,
            isBlocked: false
        });
        expect(result).toEqual({ ok: false, reason: "already_enrolled" });
    });

    it("should fail with 'blocked' if the user is blocked", () => {
        const result = canEnroll({
            isPublished: true,
            price: 0,
            alreadyEnrolled: false,
            isBlocked: true
        });
        expect(result).toEqual({ ok: false, reason: "blocked" });
    });

    it("should fail with 'payment_required' if the course has a non-zero price", () => {
        const result = canEnroll({
            isPublished: true,
            price: 10,
            alreadyEnrolled: false,
            isBlocked: false
        });
        expect(result).toEqual({ ok: false, reason: "payment_required" });
    });

    describe("Precedence Rules", () => {
        it("should prioritize 'not_published' over 'already_enrolled'", () => {
            const result = canEnroll({
                isPublished: false,
                price: 0,
                alreadyEnrolled: true,
                isBlocked: false
            });
            expect(result).toEqual({ ok: false, reason: "not_published" });
        });

        it("should prioritize 'already_enrolled' over 'blocked'", () => {
            const result = canEnroll({
                isPublished: true,
                price: 0,
                alreadyEnrolled: true,
                isBlocked: true
            });
            expect(result).toEqual({ ok: false, reason: "already_enrolled" });
        });

        it("should prioritize 'blocked' over 'payment_required'", () => {
            const result = canEnroll({
                isPublished: true,
                price: 15,
                alreadyEnrolled: false,
                isBlocked: true
            });
            expect(result).toEqual({ ok: false, reason: "blocked" });
        });

        it("should prioritize 'not_published' when all failure conditions are met", () => {
            const result = canEnroll({
                isPublished: false,
                price: 99,
                alreadyEnrolled: true,
                isBlocked: true
            });
            expect(result).toEqual({ ok: false, reason: "not_published" });
        });
    });
});
