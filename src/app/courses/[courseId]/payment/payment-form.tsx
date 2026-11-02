"use client";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/toast-provider";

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
  if (success) return <section className="mt-6" role="status"><h2 className="text-2xl font-semibold">Demo payment successful</h2><p className="my-4">You are enrolled in the course. No real money was charged.</p><Link className="rounded-control bg-brand-strong px-4 py-3 text-white" href="/dashboard">Go to my courses</Link></section>;
  return <form onSubmit={submit} className="grid gap-4">
    <label className="grid gap-1">Demo card<input aria-describedby="demo-card-help" className="rounded-control border p-3" value="DEMO •••• •••• 0000" disabled readOnly /></label>
    <p id="demo-card-help" className="text-sm">The card details are fixed and are not sent anywhere.</p>
    {error && <p role="alert">{error}</p>}
    <button disabled={pending} className="rounded-control bg-brand-strong px-4 py-3 text-white disabled:opacity-60">{pending ? "Processing…" : "Pay (demo)"}</button>
  </form>;
}
