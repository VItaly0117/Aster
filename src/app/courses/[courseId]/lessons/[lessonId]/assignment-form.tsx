"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { MAX_SUBMISSION_LENGTH, validateSubmission } from "@/lib/assignments";
import { FIELD_CONTROL_CLASS, FIELD_LABEL_CLASS } from "@/lib/field-styles";
import { buttonClassName } from "@/lib/ui-variants";

const VALIDATION_MESSAGES = {
  empty: "The answer cannot be empty",
  too_long: `The answer can be at most ${MAX_SUBMISSION_LENGTH} characters`,
} as const;

export function AssignmentForm({ assignmentId }: { assignmentId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const validation = validateSubmission(String(new FormData(form).get("answerText") ?? ""));
    setSuccess(false);
    if (!validation.ok) {
      setError(VALIDATION_MESSAGES[validation.error]);
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/assignments/${encodeURIComponent(assignmentId)}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answerText: validation.value }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        setError(body.error ?? "We could not submit your answer. Please try again.");
        return;
      }
      form.reset();
      setSuccess(true);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
      <label className="block">
        <span className={FIELD_LABEL_CLASS}>Your answer</span>
        <textarea
          name="answerText"
          rows={6}
          maxLength={MAX_SUBMISSION_LENGTH}
          className={`mt-1.5 font-mono ${FIELD_CONTROL_CLASS}`}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="text-sm text-success">
          Answer submitted.
        </p>
      )}
      <button
        type="submit"
        disabled={isSubmitting}
        className={buttonClassName()}
      >
        {isSubmitting ? "Submitting..." : "Submit"}
      </button>
    </form>
  );
}
