"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/toast-provider";

export function EnrollButton({ courseId }: { courseId: string }) {
  const router = useRouter();
  const notify = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });

      if (response.status === 401) {
        router.push(`/login?callbackUrl=${encodeURIComponent(`/courses/${courseId}`)}`);
        return;
      }

      if (!response.ok) {
        setError("We could not enroll you in this course. Please try again later.");
      notify("We could not enroll you in this course.", "error");
        return;
      }

      notify("You are now enrolled in this course.");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("We could not enroll you in this course. Please try again later.");
      notify("We could not enroll you in this course.", "error");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="mt-4" onSubmit={handleSubmit}>
      <button
        className="w-full rounded-md bg-brand-strong px-4 py-3 font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-400"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "Enrolling..." : "Enroll in course"}
      </button>
      {error ? (
        <p className="mt-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
