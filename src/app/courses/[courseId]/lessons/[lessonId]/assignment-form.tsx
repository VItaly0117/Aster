"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { MAX_SUBMISSION_LENGTH, validateSubmission } from "@/lib/assignments";

const VALIDATION_MESSAGES = {
  empty: "Відповідь не може бути порожньою",
  too_long: `Відповідь має містити не більше ${MAX_SUBMISSION_LENGTH} символів`,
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
        setError(body.error ?? "Не вдалося надіслати відповідь. Спробуйте ще раз.");
        return;
      }
      form.reset();
      setSuccess(true);
      router.refresh();
    } catch {
      setError("Помилка мережі. Спробуйте ще раз.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-3 space-y-2">
      <label className="block">
        <span className="text-sm font-medium">Ваша відповідь</span>
        <textarea
          name="answerText"
          rows={6}
          maxLength={MAX_SUBMISSION_LENGTH}
          className="mt-1 block w-full rounded-control border border-line-strong px-3 py-2 font-mono text-sm"
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="text-sm text-success">
          Відповідь надіслано.
        </p>
      )}
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-control bg-brand px-4 py-2 font-medium text-white disabled:opacity-60"
      >
        {isSubmitting ? "Надсилання..." : "Надіслати"}
      </button>
    </form>
  );
}
