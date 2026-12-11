"use client";

import { Confetti } from "@/components/confetti";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, PartyPopper, RotateCcw, X } from "lucide-react";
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

const PASS_THRESHOLD_PERCENT = 60;

export function QuizForm({
  testId,
  courseId,
  questions,
}: {
  testId: string;
  courseId: string;
  questions: ClientQuizQuestion[];
}) {
  const notify = useToast();
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalClosing, setModalClosing] = useState(false);

  // Діалог закривається анімацією (fade-out + pop-out) і зникає по animationend підкладки.
  function closeModal() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setModalOpen(false);
    else setModalClosing(true);
  }
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeModal();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen]);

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
      setModalOpen(true);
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
    setModalOpen(false);
    setError(null);
  }

  if (result) {
    const passed = result.percent >= PASS_THRESHOLD_PERCENT;
    const missedIndex = questions.findIndex((question) => {
      const item = result.perQuestion.find((entry) => entry.questionId === question.id);
      return item && !item.isCorrect;
    });
    const firstMissed = missedIndex >= 0 ? questions[missedIndex] : null;

    return (
      <>
        <section aria-live="polite" className="mt-6 space-y-5 rounded-card bg-surface p-6 shadow-card sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl text-foreground sm:text-3xl">Result: {result.resultLabel}</h2>
            <button type="button" onClick={() => setModalOpen(true)} className={buttonClassName({ variant: "ghost", size: "sm" })}>
              View summary
            </button>
          </div>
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
                    {item?.isCorrect ? "— correct" : "— incorrect"}
                  </span>
                </li>
              );
            })}
          </ol>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link href={`/courses/${courseId}`} className={buttonClassName()}>
              Continue to assignment
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <button type="button" onClick={retry} className={buttonClassName({ variant: "secondary" })}>
              Try again
            </button>
          </div>
        </section>

        {modalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quiz-result-title"
            onAnimationEnd={(event) => {
              if (modalClosing && event.target === event.currentTarget) {
                setModalOpen(false);
                setModalClosing(false);
              }
            }}
            className={`${modalClosing ? "fade-out" : "fade-in"} fixed inset-0 z-50 flex items-center justify-center bg-night/75 p-4 backdrop-blur-xs`}
          >
            {passed && <Confetti />}
            <div className={`${modalClosing ? "pop-out" : "pop-in"} relative flex max-h-[92vh] w-full max-w-[520px] flex-col items-center gap-5 overflow-y-auto rounded-card bg-surface p-6 text-center shadow-float sm:p-9`}>
              <button
                type="button"
                aria-label="Close results"
                onClick={closeModal}
                className="self-end rounded-full p-1 text-muted transition hover:bg-surface-muted hover:text-foreground"
              >
                <X aria-hidden="true" className="size-5" />
              </button>

              {/* Зберігаємо заголовок формату «Result: …» для скрінрідерів та e2e-тестів */}
              <p className="sr-only">Result: {result.resultLabel}</p>

              <div
                aria-hidden="true"
                style={{ animationDelay: "0.15s" }}
                className={
                  passed
                    ? "pop-in flex size-[72px] shrink-0 items-center justify-center rounded-full bg-success-soft text-success"
                    : "flex size-[72px] shrink-0 items-center justify-center rounded-full bg-warning-soft text-warning"
                }
              >
                {passed ? <PartyPopper className="size-8" /> : <RotateCcw className="size-8" />}
              </div>

              <p
                id="quiz-result-title"
                className="font-display text-[28px] leading-[1.15] text-brand sm:text-[36px]"
              >
                {passed ? "Look at you, moving forward." : "Keep going, you’re getting closer."}
              </p>

              <span
                className={
                  passed
                    ? "rounded-full bg-success-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-success"
                    : "rounded-full bg-warning-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-warning"
                }
              >
                {passed ? "Quiz passed" : "Keep practicing"}
              </span>

              <div className="flex w-full items-start justify-center gap-8 sm:gap-10">
                <div className="flex flex-col items-center gap-1">
                  <p className="font-display text-[42px] leading-none text-brand sm:text-[48px]">{result.percent}%</p>
                  <p className="text-xs text-muted">Your score</p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <p className="font-display text-[42px] leading-none text-foreground sm:text-[48px]">
                    {result.correctCount}/{result.totalCount}
                  </p>
                  <p className="text-xs text-muted">Correct answers</p>
                </div>
              </div>

              <p className="text-[13px] leading-relaxed text-muted">
                {result.wrongCount === 0
                  ? "Every answer spot on. You’re ready for what’s next."
                  : "You’ve got the essentials. Take another look at what you missed, then keep building your confidence."}
              </p>

              {firstMissed && (
                <div className="flex w-full flex-col gap-1.5 rounded-[12px] bg-warning-soft p-4 text-left text-xs leading-relaxed">
                  <p className="font-semibold text-warning">
                    One idea to revisit · Question {missedIndex + 1}
                  </p>
                  <p className="text-foreground">{firstMissed.text}</p>
                </div>
              )}

              <Link href={`/courses/${courseId}`} className={buttonClassName({ size: "lg", fullWidth: true })}>
                Continue to assignment
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>

              <div className="flex items-center justify-center gap-6 text-xs">
                <button
                  type="button"
                  onClick={closeModal}
                  className="font-semibold text-brand hover:text-brand-strong"
                >
                  Review answers
                </button>
                <button type="button" onClick={retry} className="text-muted hover:text-foreground">
                  Try again
                </button>
              </div>
            </div>
          </div>
        )}
      </>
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
              <label key={answer.id} className="clear-both flex cursor-pointer items-center gap-3 rounded-control border border-line px-4 py-3 text-sm text-foreground hover:border-brand transition-colors duration-200 has-[:checked]:border-brand has-[:checked]:bg-brand-soft">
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
