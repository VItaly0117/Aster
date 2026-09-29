export interface EnrollmentInput {
    isPublished: boolean;
    price: number;
    alreadyEnrolled: boolean;
    isBlocked: boolean;
}

export type EnrollmentFailureReason = 
    | "not_published" 
    | "already_enrolled" 
    | "blocked" 
    | "payment_required";

export type EnrollmentDecision =
    | { ok: true }
    | { ok: false; reason: EnrollmentFailureReason };

/**
 * Evaluates whether a user can enroll in a course based on strict precedence rules.
 */
export function canEnroll(input: EnrollmentInput): EnrollmentDecision {
    if (!input.isPublished) {
        return { ok: false, reason: "not_published" };
    }

    if (input.alreadyEnrolled) {
        return { ok: false, reason: "already_enrolled" };
    }

    if (input.isBlocked) {
        return { ok: false, reason: "blocked" };
    }

    if (input.price > 0) {
        return { ok: false, reason: "payment_required" };
    }

    return { ok: true };
}
