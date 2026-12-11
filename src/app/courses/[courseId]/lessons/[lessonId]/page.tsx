import { ScrollProgress } from "@/components/scroll-progress";
import { Breadcrumbs } from "@/components/breadcrumbs";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, FileText } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { PageShell, Panel } from "@/components/ui/page";
import { ProgressBar } from "@/components/ui/progress-bar";
import { SUBMISSION_STATUS_LABELS } from "@/lib/assignment-review";
import { requireUser } from "@/lib/auth-guards";
import { canViewLesson, getPrevNextLessonIds } from "@/lib/lesson-nav";
import { getCourseCompletionState } from "@/lib/lesson-progress";
import { loadLessonPageData, type LessonPageData } from "@/lib/lesson-progress-data";
import { buttonClassName, cx } from "@/lib/ui-variants";
import { getYouTubeEmbedUrl } from "@/lib/video";
import { AssignmentForm } from "./assignment-form";
import { CompleteLessonButton } from "./complete-lesson-button";

// Сторінка уроку — Епік 7 (docs/07-task-backlog.md), ядро навчального процесу:
// матеріал уроку, додаткові матеріали, прогрес курсу, "Завершити урок", навігація,
// практичне завдання (Епік 10).
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short" });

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
      <PageShell width="reading">
        <EmptyState
          title="This lesson is temporarily unavailable"
          action={
            <Link className={buttonClassName()} href="/dashboard">
              Back to dashboard
            </Link>
          }
        >
          We could not load the lesson. Please refresh the page later.
        </EmptyState>
      </PageShell>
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
    <PageShell width="wide" className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-12">
      <ScrollProgress />
      <article className="min-w-0">
        <Breadcrumbs items={[{ label: data.course.title, href: `/courses/${courseId}` }, { label: data.module.title }, { label: data.lesson.title }]} />

        <header className="mb-6 flex flex-col gap-3">
          <p className="text-[11px] font-semibold uppercase leading-normal tracking-wide text-brand">{data.module.title}</p>
          <h1 className="font-display text-4xl leading-[1.15] text-foreground lg:text-[40px]">{data.lesson.title}</h1>
        </header>

        {data.enrollmentStatus === "COMPLETED" && (
          <Alert tone="success" className="mb-6">
            Course completed.{" "}
            {data.certificateNumber && (
              <Link className="font-semibold underline" href={`/certificates/${data.certificateNumber}`}>
                View certificate
              </Link>
            )}
          </Alert>
        )}

        <div className="mb-6">
          <div className="mb-2 flex justify-between text-sm text-muted">
            <span>Course progress</span>
            <span className="font-semibold text-foreground">{progressPercent}%</span>
          </div>
          <ProgressBar label="Course completion progress" value={progressPercent} />
        </div>

        <Panel className="p-6 lg:p-8">
          <LessonContent lesson={data.lesson} />
        </Panel>

        {data.lesson.materials.length > 0 && (
          <section className="mt-8" aria-labelledby="materials-heading">
            <h2 id="materials-heading" className="font-display text-2xl text-foreground">Additional materials</h2>
            <ul className="mt-4 grid gap-3">
              {data.lesson.materials.map((material) => {
                const href = safeHref(material.fileUrl);
                const label = material.fileType ? `${material.title} (${material.fileType})` : material.title;
                return (
                  <li key={material.id} className="flex items-center gap-3 rounded-card bg-surface px-5 py-4 text-sm shadow-card">
                    <FileText aria-hidden="true" className="size-5 shrink-0 text-brand" />
                    {href ? (
                      <a className="font-semibold text-foreground hover:text-brand" href={href} target="_blank" rel="noopener noreferrer" download>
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
          <Panel key={assignment.id} className="mt-8 p-6">
            <h2 className="font-display text-2xl text-foreground">Assignment</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted-strong">{assignment.taskText}</p>
            {assignment.lastSubmission && (
              <p className="mt-4 text-sm text-muted">
                Status:{" "}
                <strong className={assignment.lastSubmission.status === "REVIEWED" ? "text-success" : "text-warning"}>
                  {SUBMISSION_STATUS_LABELS[assignment.lastSubmission.status]}
                </strong>{" "}
                (last answer {dateFormatter.format(assignment.lastSubmission.submittedAt)})
              </p>
            )}
            {isEnrolled ? (
              <AssignmentForm assignmentId={assignment.id} />
            ) : (
              <p className="mt-3 text-sm text-muted">Only students enrolled in the course can submit answers.</p>
            )}
          </Panel>
        ))}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          {prevLessonId ? (
            <Link className={buttonClassName({ variant: "secondary" })} href={lessonHref(prevLessonId)}>
              ← Previous lesson
            </Link>
          ) : (
            <span />
          )}
          {isEnrolled ? (
            <CompleteLessonButton courseId={courseId} lessonId={lessonId} isCompleted={completed.has(lessonId)} />
          ) : (
            <p className="text-sm text-muted">Administrator preview: progress is not saved.</p>
          )}
          {nextLessonId ? (
            <Link className={buttonClassName({ variant: "secondary" })} href={lessonHref(nextLessonId)}>
              Next lesson →
            </Link>
          ) : (
            <span />
          )}
        </div>
      </article>

      <aside aria-label="Course contents" className="lg:sticky lg:top-28">
        <Panel as="div" className="p-5">
          <h2 className="font-display text-2xl text-foreground">Course contents</h2>
          <ol className="mt-4 space-y-5">
            {data.outline.map((module) => (
              <li key={module.id}>
                <p className="text-[13px] font-semibold text-foreground">{module.title}</p>
                <ol className="mt-2 space-y-1">
                  {module.lessons.map((lesson) => {
                    const current = lesson.id === lessonId;
                    const done = completed.has(lesson.id);
                    return (
                      <li key={lesson.id}>
                        <Link
                          href={lessonHref(lesson.id)}
                          aria-current={current ? "page" : undefined}
                          className={cx(
                            "flex items-start gap-2.5 rounded-control px-3 py-2 text-[13px] leading-normal",
                            current ? "bg-brand-soft font-semibold text-brand" : "text-muted-strong hover:bg-surface-muted",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cx(
                              "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
                              done ? "border-success bg-success text-white" : "border-line-strong",
                            )}
                          >
                            {done && <Check className="size-3" strokeWidth={3} />}
                          </span>
                          <span>
                            {done ? <span className="sr-only">Completed: </span> : null}
                            {lesson.title}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
                {module.hasTest && (
                  <Link
                    className={cx(buttonClassName({ variant: "secondary", size: "sm" }), "mt-2")}
                    href={`/courses/${courseId}/modules/${module.id}/test`}
                  >
                    Take the module test
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </Link>
                )}
              </li>
            ))}
          </ol>
          <Link className="mt-5 flex items-center gap-2 text-[13px] font-semibold text-brand hover:text-brand-strong" href={`/courses/${courseId}`}>
            <ArrowLeft aria-hidden="true" className="size-4" /> Course page
          </Link>
        </Panel>
      </aside>
    </PageShell>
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
          className="aspect-video w-full rounded-control"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }
    return <ExternalLink url={lesson.content} label="Open video" />;
  }

  if (lesson.contentType === "PRESENTATION") {
    return <ExternalLink url={lesson.content} label="Open presentation" />;
  }

  const paragraphs = lesson.content.split(/\n\s*\n/).filter((paragraph) => paragraph.trim() !== "");
  return (
    <div className="space-y-5 text-[17px] leading-8 text-foreground">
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
    return <p className="text-sm text-muted">This material is unavailable: the link is invalid.</p>;
  }
  return (
    <a className={buttonClassName()} href={href} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  );
}
