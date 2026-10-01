import Link from "next/link";
import { notFound } from "next/navigation";
import { loadSubmission } from "@/lib/assignment-review-data";
import { requireAdmin } from "@/lib/auth-guards";
import { MarkReviewedButton } from "../mark-reviewed-button";
import { SubmissionStatusBadge } from "../status-badge";

// Відповідь студента на практичне завдання: текст завдання, відповідь, «Позначити перевіреним».
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("uk-UA", { dateStyle: "long", timeStyle: "short" });

export default async function AdminSubmissionPage({ params }: PageProps<"/admin/assignments/[submissionId]">) {
  await requireAdmin();
  const { submissionId } = await params;
  const submission = await loadSubmission(submissionId);
  if (!submission) {
    notFound();
  }
  const { user, assignment } = submission;
  const { lesson } = assignment;
  const course = lesson.module.course;

  return (
    <main className="space-y-6">
      <Link className="text-sm text-blue-600 underline" href="/admin/assignments">← До списку відповідей</Link>
      <div>
        <h1 className="text-2xl font-semibold">Відповідь на практичне завдання</h1>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-neutral-600">
          <SubmissionStatusBadge status={submission.status} />
          надіслано {dateFormatter.format(submission.submittedAt)}
        </p>
      </div>

      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-neutral-500">Студент</dt>
          <dd>
            {user.firstName} {user.lastName} ·{" "}
            <Link className="text-blue-600 underline" href={`/admin/users?q=${encodeURIComponent(user.email)}`}>{user.email}</Link>
          </dd>
        </div>
        <div>
          <dt className="text-neutral-500">Курс / модуль / урок</dt>
          <dd>
            {course.title} / {lesson.module.title} /{" "}
            <Link className="text-blue-600 underline" href={`/courses/${course.id}/lessons/${lesson.id}`}>{lesson.title}</Link>
          </dd>
        </div>
      </dl>

      <section>
        <h2 className="text-lg font-semibold">Завдання</h2>
        <p className="mt-2 whitespace-pre-line rounded border border-neutral-200 p-3 text-sm">{assignment.taskText}</p>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Відповідь студента</h2>
        <pre className="mt-2 whitespace-pre-wrap break-words rounded border border-neutral-200 bg-neutral-50 p-3 font-mono text-sm">{submission.answerText}</pre>
      </section>

      <MarkReviewedButton submissionId={submission.id} reviewed={submission.status === "REVIEWED"} />
    </main>
  );
}
