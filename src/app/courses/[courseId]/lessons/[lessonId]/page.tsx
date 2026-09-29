// Сторінка уроку — Епік 7 (docs/07-task-backlog.md), ключова частина навчального процесу.
// TODO: матеріал уроку (відео/текст), кнопка "Завершити урок" → POST /api/lessons/[id]/complete,
// оновлення прогресу (Епік 8), навігація "Наступний/Попередній урок".
export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}) {
  const { courseId, lessonId } = await params;
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">
        Урок {lessonId} курсу {courseId}
      </h1>
      <p className="mt-2 text-sm text-neutral-500">Заглушка — Епік 7.</p>
    </main>
  );
}
