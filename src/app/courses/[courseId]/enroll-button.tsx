"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import { alertClassName, buttonClassName, type ButtonSize } from "@/lib/ui-variants";

export function EnrollButton({
  courseId,
  size = "lg",
  fullWidth = true,
}: {
  courseId: string;
  size?: ButtonSize;
  fullWidth?: boolean;
}) {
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
    <form onSubmit={handleSubmit}>
      <button className={buttonClassName({ size, fullWidth })} disabled={isSubmitting} type="submit">
        {isSubmitting ? "Enrolling..." : "Enroll in course"}
      </button>
      {error ? (
        <p className={`${alertClassName("danger")} mt-3`} role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
