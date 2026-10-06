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
      if (!response.ok) throw new Error("Не вдалося виконати демо-оплату. Перевірте вхід і спробуйте ще раз.");
      setSuccess(true); notify("Навчальний платіж успішний");
    } catch {
      setError("Не вдалося виконати демо-оплату. Перевірте вхід і спробуйте ще раз.");
      notify("Не вдалося виконати демо-оплату.", "error");
    } finally { setPending(false); }
  }
  if (success) return <section className="mt-6" role="status"><h2 className="text-2xl font-semibold">Навчальний платіж успішний</h2><p className="my-4">Ви записані на курс. Реальні кошти не списувалися.</p><Link className="rounded-control bg-brand-strong px-4 py-3 text-white" href="/dashboard">Перейти до моїх курсів</Link></section>;
  return <form onSubmit={submit} className="grid gap-4">
    <label className="grid gap-1">Демо-картка<input aria-describedby="demo-card-help" className="rounded-control border p-3" value="DEMO •••• •••• 0000" disabled readOnly /></label>
    <p id="demo-card-help" className="text-sm">Реквізити фіксовані й нікуди не надсилаються.</p>
    {error && <p role="alert">{error}</p>}
    <button disabled={pending} className="rounded-control bg-brand-strong px-4 py-3 text-white disabled:opacity-60">{pending ? "Обробка…" : "Оплатити (демо)"}</button>
  </form>;
}
