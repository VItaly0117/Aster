// Публічна перевірка сертифіката — Епік 11 (docs/07-task-backlog.md), опційна частина.
export default async function CertificatePage({
  params,
}: {
  params: Promise<{ number: string }>;
}) {
  const { number } = await params;
  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Сертифікат №{number}</h1>
      <p className="mt-2 text-sm text-neutral-500">Заглушка — Епік 11.</p>
    </main>
  );
}
