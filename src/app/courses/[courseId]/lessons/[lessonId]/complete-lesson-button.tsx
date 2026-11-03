"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import { buttonClassName } from "@/lib/ui-variants";

type CompleteResponse = {
  progressPercent?: number;
  nextLessonId?: string | null;
  courseCompleted?: boolean;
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
      if (body.courseCompleted) {
        router.push("/dashboard");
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
        {isSubmitting ? "Saving..." : isCompleted ? "Lesson completed - continue" : "Complete lesson"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
