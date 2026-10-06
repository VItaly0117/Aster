"use client";

import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import type { ClientQuizQuestion } from "@/lib/quiz";
import { alertClassName } from "@/lib/ui-variants";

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
            : "Не вдалося надіслати відповіді";
        setError(message);
        notify(message, "error");
        return;
      }
      setResult(data as SubmitResult);
      notify("Відповіді збережено. Результат тесту готовий.");
    } catch {
      notify("Не вдалося надіслати відповіді.", "error");
      setError("Не вдалося надіслати відповіді. Перевірте з'єднання.");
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
      <section aria-live="polite" className="mt-6 space-y-4">
        <h2 className="text-xl font-semibold">Результат: {result.resultLabel}</h2>
        <ul className="text-sm">
          <li>Правильних відповідей: {result.correctCount}</li>
          <li>Неправильних відповідей: {result.wrongCount}</li>
          <li>Відсоток правильних: {result.percent}%</li>
        </ul>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {questions.map((question) => {
            const item = result.perQuestion.find((entry) => entry.questionId === question.id);
            return (
              <li key={question.id}>
                {question.text}{" "}
                <span className={item?.isCorrect ? "text-success" : "text-danger"}>
                  {item?.isCorrect ? "— вірно" : "— невірно"}
                </span>
              </li>
            );
          })}
        </ol>
        <button type="button" onClick={retry} className="rounded-control border px-4 py-2 text-sm">
          Спробувати ще раз
        </button>
      </section>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-6">
      {questions.map((question, index) => (
        <fieldset key={question.id} className="space-y-2">
          <legend className="font-medium">
            {index + 1}. {question.text}
          </legend>
          {question.allowMultiple && (
            <p className="text-xs text-muted">Можна обрати кілька відповідей</p>
          )}
          {question.answers.map((answer) => {
            const checked = (answers[question.id] ?? []).includes(answer.id);
            return (
              <label key={answer.id} className="flex items-center gap-2 text-sm">
                <input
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
        className="rounded-control bg-brand px-4 py-2 text-sm text-white disabled:opacity-50"
      >
        {submitting ? "Надсилаємо…" : "Завершити тест"}
      </button>
    </form>
  );
}
