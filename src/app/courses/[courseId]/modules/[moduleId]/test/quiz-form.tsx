"use client";

import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import type { ClientQuizQuestion } from "@/lib/quiz";
import { alertClassName, buttonClassName } from "@/lib/ui-variants";

// Форма проходження тесту — Епік 9. Правильних відповідей у браузері немає взагалі:
// питання приходять через toClientQuiz(), а оцінку рахує сервер (/api/tests/[id]/submit).

interface SubmitResult {
  correctCount: number;
  wrongCount: number;
  totalCount: number;
  percent: number;
  resultLabel: string;
  perQuestion: { questionId: string; isCorrect: boolean }[];
}

export function QuizForm({ testId, questions }: { testId: string; questions: ClientQuizQuestion[] }) {
  const notify = useToast();
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function select(question: ClientQuizQuestion, answerId: string) {
    setAnswers((prev) => {
      const current = prev[question.id] ?? [];
      if (!question.allowMultiple) {
        return { ...prev, [question.id]: [answerId] };
      }
      const next = current.includes(answerId)
        ? current.filter((id) => id !== answerId)
        : [...current, answerId];
      return { ...prev, [question.id]: next };
    });
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(`/api/tests/${testId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "We could not submit your answers";
        setError(message);
        notify(message, "error");
        return;
      }
      setResult(data as SubmitResult);
      notify("Answers saved. Your test result is ready.");
    } catch {
      notify("We could not submit your answers.", "error");
      setError("We could not submit your answers. Check your connection.");
    } finally {
      setSubmitting(false);
    }
  }

  function retry() {
    setAnswers({});
    setResult(null);
    setError(null);
  }

  if (result) {
    return (
      <section aria-live="polite" className="mt-6 space-y-5 rounded-card bg-surface p-6 shadow-card">
        <h2 className="font-display text-3xl text-foreground">Result: {result.resultLabel}</h2>
        <ul className="grid gap-1 text-sm text-muted-strong">
          <li>Correct answers: {result.correctCount}</li>
          <li>Incorrect answers: {result.wrongCount}</li>
          <li>Percent correct: {result.percent}%</li>
        </ul>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-foreground">
          {questions.map((question) => {
            const item = result.perQuestion.find((entry) => entry.questionId === question.id);
            return (
              <li key={question.id}>
                {question.text}{" "}
                <span className={item?.isCorrect ? "font-semibold text-success" : "font-semibold text-danger"}>
                  {item?.isCorrect ? "- correct" : "- incorrect"}
                </span>
              </li>
            );
          })}
        </ol>
        <button type="button" onClick={retry} className={buttonClassName({ variant: "secondary" })}>
          Try again
        </button>
      </section>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-5">
      {questions.map((question, index) => (
        <fieldset key={question.id} className="space-y-2.5 rounded-card bg-surface p-6 shadow-card">
          <legend className="float-left mb-1 w-full font-display text-xl leading-[1.3] text-foreground">
            {index + 1}. {question.text}
          </legend>
          {question.allowMultiple && (
            <p className="clear-both text-xs text-muted">You can select more than one answer</p>
          )}
          {question.answers.map((answer) => {
            const checked = (answers[question.id] ?? []).includes(answer.id);
            return (
              <label key={answer.id} className="clear-both flex cursor-pointer items-center gap-3 rounded-control border border-line px-4 py-3 text-sm text-foreground hover:border-brand has-[:checked]:border-brand has-[:checked]:bg-brand-soft">
                <input
                  className="size-4 accent-brand"
                  type={question.allowMultiple ? "checkbox" : "radio"}
                  name={question.id}
                  checked={checked}
                  onChange={() => select(question, answer.id)}
                />
                {answer.text}
              </label>
            );
          })}
        </fieldset>
      ))}
      {error && (
        <p role="alert" className={alertClassName("danger")}>
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={submitting}
        className={buttonClassName({ size: "lg" })}
      >
        {submitting ? "Submitting…" : "Finish test"}
      </button>
    </form>
  );
}
