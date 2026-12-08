"use client";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import { FIELD_CONTROL_CLASS, FIELD_HINT_CLASS, FIELD_LABEL_CLASS } from "@/lib/field-styles";
import { alertClassName, buttonClassName } from "@/lib/ui-variants";

export function DemoPaymentForm({ courseId }: { courseId: string }) {
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const notify = useToast();
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setError(null);
    try {
      // Жодних реквізитів картки: сервер отримує лише курс і прапорець демо.
      const response = await fetch("/api/enroll", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ courseId, demoPayment: true }) });
      if (!response.ok) throw new Error("We could not complete the demo payment. Check that you are logged in and try again.");
      setSuccess(true); notify("Demo payment successful");
    } catch {
      setError("We could not complete the demo payment. Check that you are logged in and try again.");
      notify("We could not complete the demo payment.", "error");
    } finally { setPending(false); }
  }
  if (success) {
    return (
      <section role="status" className="text-center">
        <h2 className="font-display text-3xl text-foreground">Demo payment successful</h2>
        <p className="my-4 text-sm text-muted">You are enrolled in the course. No real money was charged.</p>
        <Link className={buttonClassName({ size: "lg" })} href="/dashboard">Go to my courses</Link>
      </section>
    );
  }
  return (
    <form onSubmit={submit} className="grid gap-4">
      <label className="grid gap-1.5">
        <span className={FIELD_LABEL_CLASS}>Demo card</span>
        <input aria-describedby="demo-card-help" className={FIELD_CONTROL_CLASS} value="DEMO •••• •••• 0000" disabled readOnly />
      </label>
      <p id="demo-card-help" className={FIELD_HINT_CLASS}>The card details are fixed and are not sent anywhere.</p>
      {error && <p role="alert" className={alertClassName("danger")}>{error}</p>}
      <button disabled={pending} className={buttonClassName({ size: "lg", fullWidth: true })} type="submit">{pending ? "Processing…" : "Pay (demo)"}</button>
    </form>
  );
}
