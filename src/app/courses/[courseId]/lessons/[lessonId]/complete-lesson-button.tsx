"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import { buttonClassName } from "@/lib/ui-variants";

type CompleteResponse = {
  progressPercent?: number;
  nextLessonId?: string | null;
  courseCompleted?: boolean;
  certificateNumber?: string | null;
  error?: string;
};

export function CompleteLessonButton({
  courseId,
  lessonId,
  isCompleted,
}: {
  courseId: string;
  lessonId: string;
  isCompleted: boolean;
}) {
  const router = useRouter();
  const notify = useToast();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);

  async function handleClick() {
    setError(null);
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/lessons/${encodeURIComponent(lessonId)}/complete`, { method: "POST" });
      const body = (await response.json().catch(() => ({}))) as CompleteResponse;
      if (!response.ok) {
        notify("We could not save your progress.", "error");
        setError(body.error ?? "We could not save your progress. Please try again.");
        setIsSubmitting(false);
        return;
      }
      notify("Lesson completed. Progress saved.");
      // Даємо галочці домалюватися (0,4 с), потім переходимо далі.
      setJustCompleted(true);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        await new Promise((resolve) => setTimeout(resolve, 550));
      }
      if (body.courseCompleted) {
        // З номером сертифіката кабінет відкриється з церемонією вручення.
        router.push(body.certificateNumber ? `/dashboard?certificate=${encodeURIComponent(body.certificateNumber)}` : "/dashboard");
      } else if (body.nextLessonId && body.nextLessonId !== lessonId) {
        router.push(`/courses/${courseId}/lessons/${body.nextLessonId}`);
      }
      // refresh() оновлює прогрес-бар і позначки пройдених уроків у серверних компонентах.
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      notify("Network error. Please try again.", "error");
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={isSubmitting}
        className={buttonClassName({ size: "lg" })}
      >
        {justCompleted ? (
          <span className="inline-flex items-center gap-2">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <path className="draw-check" d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            Completed
          </span>
        ) : isSubmitting ? (
          "Saving..."
        ) : isCompleted ? (
          "Lesson completed - continue"
        ) : (
          "Complete lesson"
        )}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
