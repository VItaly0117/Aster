"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/toast-provider";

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
        notify("Не вдалося зберегти прогрес.", "error");
        setError(body.error ?? "Не вдалося зберегти прогрес. Спробуйте ще раз.");
        setIsSubmitting(false);
        return;
      }
      notify("Урок завершено. Прогрес збережено.");
      if (body.courseCompleted) {
        router.push("/dashboard");
      } else if (body.nextLessonId && body.nextLessonId !== lessonId) {
        router.push(`/courses/${courseId}/lessons/${body.nextLessonId}`);
      }
      // refresh() оновлює прогрес-бар і позначки пройдених уроків у серверних компонентах.
      router.refresh();
    } catch {
      setError("Помилка мережі. Спробуйте ще раз.");
      notify("Помилка мережі. Спробуйте ще раз.", "error");
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={isSubmitting}
        className="rounded-control bg-green-700 px-4 py-2 font-medium text-white disabled:opacity-60"
      >
        {isSubmitting ? "Збереження..." : isCompleted ? "Урок пройдено — далі" : "Завершити урок"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
