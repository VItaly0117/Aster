// Сторінка курсу — Епік 5 (docs/07-task-backlog.md).
// TODO: опис, автор, категорія, рівень, тривалість, рейтинг, "Чого навчиться",
// програма курсу (модулі/уроки), кнопка "Записатися на курс".
export default async function CoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Курс: {courseId}</h1>
      <p className="mt-2 text-sm text-neutral-500">Заглушка — Епік 5.</p>
    </main>
  );
}
