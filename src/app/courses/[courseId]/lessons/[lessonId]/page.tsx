import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-guards";
import { canViewLesson, getPrevNextLessonIds } from "@/lib/lesson-nav";
import { getCourseCompletionState } from "@/lib/lesson-progress";
import { loadLessonPageData, type LessonPageData } from "@/lib/lesson-progress-data";
import { getYouTubeEmbedUrl } from "@/lib/video";
import { AssignmentForm } from "./assignment-form";
import { CompleteLessonButton } from "./complete-lesson-button";

// Сторінка уроку — Епік 7 (docs/07-task-backlog.md), ядро навчального процесу:
// матеріал уроку, додаткові матеріали, прогрес курсу, "Завершити урок", навігація,
// практичне завдання (Епік 10).
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("uk-UA", { dateStyle: "long", timeStyle: "short" });

const SUBMISSION_STATUS_LABELS = {
  SUBMITTED: "Надіслано, очікує перевірки",
  REVIEWED: "Перевірено",
} as const;

// URL з контенту/матеріалів вводить адміністратор; усе, що не http(s) чи відносний шлях
// (напр. javascript:), не робимо посиланням.
function safeHref(url: string): string | null {
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed) || (trimmed.startsWith("/") && !trimmed.startsWith("//"))) {
    return trimmed;
  }
  return null;
}

export default async function LessonPage({ params }: PageProps<"/courses/[courseId]/lessons/[lessonId]">) {
  const user = await requireUser();
  const { courseId, lessonId } = await params;
  const result = await loadLessonPageData(courseId, lessonId, user.id);

  if (result.type === "not_found") {
    notFound();
  }
  if (result.type === "error") {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-12">
        <h1 className="text-2xl font-semibold">Урок тимчасово недоступний</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Не вдалося завантажити урок. Спробуйте оновити сторінку пізніше.
        </p>
        <Link className="mt-4 inline-block text-blue-600 underline" href="/dashboard">
          До особистого кабінету
        </Link>
      </main>
    );
  }

  const data = result.data;
  const isEnrolled = data.enrollmentStatus !== null;
  if (!canViewLesson(user.role, isEnrolled)) {
    redirect(`/courses/${courseId}`);
  }

  const { prevLessonId, nextLessonId } = getPrevNextLessonIds(data.orderedLessonIds, lessonId);
  const { progressPercent } = getCourseCompletionState(data.orderedLessonIds, data.completedLessonIds);
  const completed = new Set(data.completedLessonIds);
  const lessonHref = (id: string) => `/courses/${courseId}/lessons/${id}`;

  return (
    <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 lg:grid-cols-[1fr_16rem]">
      <article className="min-w-0">
        <nav aria-label="Навігація" className="text-sm text-neutral-500">
          <ol className="flex flex-wrap gap-1">
            <li>
              <Link className="underline" href={`/courses/${courseId}`}>
                {data.course.title}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>{data.module.title}</li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-neutral-800">
              {data.lesson.title}
            </li>
          </ol>
        </nav>

        <h1 className="mt-3 text-2xl font-semibold">{data.lesson.title}</h1>

        {data.enrollmentStatus === "COMPLETED" && (
          <p role="status" className="mt-4 rounded bg-green-50 px-3 py-2 text-sm text-green-800">
            Курс завершено.{" "}
            {data.certificateNumber && (
              <Link className="underline" href={`/certificates/${data.certificateNumber}`}>
                Переглянути сертифікат
              </Link>
            )}
          </p>
        )}

        <div className="mt-4">
          <div className="flex justify-between text-sm">
            <span>Прогрес курсу</span>
            <span>{progressPercent}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-1 h-2 rounded bg-neutral-200"
          >
            <div className="h-2 rounded bg-blue-600" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        <section className="mt-6">
          <LessonContent lesson={data.lesson} />
        </section>

        {data.lesson.materials.length > 0 && (
          <section className="mt-8">
            <h2 className="text-lg font-semibold">Додаткові матеріали</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {data.lesson.materials.map((material) => {
                const href = safeHref(material.fileUrl);
                const label = material.fileType ? `${material.title} (${material.fileType})` : material.title;
                return (
                  <li key={material.id}>
                    {href ? (
                      <a className="text-blue-600 underline" href={href} target="_blank" rel="noopener noreferrer" download>
                        {label}
                      </a>
                    ) : (
                      label
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {data.assignments.map((assignment) => (
          <section key={assignment.id} className="mt-8 rounded border border-neutral-200 p-4">
            <h2 className="text-lg font-semibold">Практичне завдання</h2>
            <p className="mt-2 whitespace-pre-line text-sm">{assignment.taskText}</p>
            {assignment.lastSubmission && (
              <p className="mt-3 text-sm text-neutral-600">
                Остання відповідь: {SUBMISSION_STATUS_LABELS[assignment.lastSubmission.status]} (
                {dateFormatter.format(assignment.lastSubmission.submittedAt)})
              </p>
            )}
            {isEnrolled ? (
              <AssignmentForm assignmentId={assignment.id} />
            ) : (
              <p className="mt-3 text-sm text-neutral-500">Надсилати відповіді можуть лише записані на курс.</p>
            )}
          </section>
        ))}

        <div className="mt-10 flex flex-wrap items-start justify-between gap-4 border-t border-neutral-200 pt-6">
          {prevLessonId ? (
            <Link className="text-blue-600 underline" href={lessonHref(prevLessonId)}>
              ← Попередній урок
            </Link>
          ) : (
            <span />
          )}
          {isEnrolled ? (
            <CompleteLessonButton courseId={courseId} lessonId={lessonId} isCompleted={completed.has(lessonId)} />
          ) : (
            <p className="text-sm text-neutral-500">Перегляд адміністратора: прогрес не зберігається.</p>
          )}
          {nextLessonId ? (
            <Link className="text-blue-600 underline" href={lessonHref(nextLessonId)}>
              Наступний урок →
            </Link>
          ) : (
            <span />
          )}
        </div>
      </article>

      <aside aria-label="Зміст курсу" className="text-sm">
        <h2 className="font-semibold">Зміст курсу</h2>
        <ol className="mt-2 space-y-3">
          {data.outline.map((module) => (
            <li key={module.id}>
              <p className="font-medium">{module.title}</p>
              <ol className="mt-1 space-y-1">
                {module.lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <Link
                      href={lessonHref(lesson.id)}
                      aria-current={lesson.id === lessonId ? "page" : undefined}
                      className={lesson.id === lessonId ? "font-semibold" : "text-blue-600 underline"}
                    >
                      {completed.has(lesson.id) ? "✓ " : ""}
                      {lesson.title}
                    </Link>
                  </li>
                ))}
              </ol>
              {module.hasTest && (
                <Link
                  className="mt-1 inline-block text-blue-600 underline"
                  href={`/courses/${courseId}/modules/${module.id}/test`}
                >
                  Пройти тест модуля
                </Link>
              )}
            </li>
          ))}
        </ol>
      </aside>
    </main>
  );
}

function LessonContent({ lesson }: { lesson: LessonPageData["lesson"] }) {
  if (lesson.contentType === "VIDEO") {
    const embedUrl = getYouTubeEmbedUrl(lesson.content);
    if (embedUrl) {
      return (
        <iframe
          src={embedUrl}
          title={lesson.title}
          className="aspect-video w-full rounded"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }
    return <ExternalLink url={lesson.content} label="Відкрити відео" />;
  }

  if (lesson.contentType === "PRESENTATION") {
    return <ExternalLink url={lesson.content} label="Відкрити презентацію" />;
  }

  const paragraphs = lesson.content.split(/\n\s*\n/).filter((paragraph) => paragraph.trim() !== "");
  return (
    <div className="space-y-4 leading-relaxed">
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="whitespace-pre-line">
          {paragraph.trim()}
        </p>
      ))}
    </div>
  );
}

function ExternalLink({ url, label }: { url: string; label: string }) {
  const href = safeHref(url);
  if (!href) {
    return <p className="text-sm text-neutral-500">Матеріал недоступний: некоректне посилання.</p>;
  }
  return (
    <a className="text-blue-600 underline" href={href} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  );
}
