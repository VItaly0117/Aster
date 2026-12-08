import Link from "next/link";
import { notFound } from "next/navigation";
import { loadSubmission } from "@/lib/assignment-review-data";
import { requireAdmin } from "@/lib/auth-guards";
import { MarkReviewedButton } from "../mark-reviewed-button";
import { SubmissionStatusBadge } from "../status-badge";

// Відповідь студента на практичне завдання: текст завдання, відповідь, «Позначити перевіреним».
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short" });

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
      <Link className="text-sm text-brand font-semibold hover:text-brand-strong" href="/admin/assignments">← Back to answers</Link>
      <div>
        <h1 className="font-display text-[32px] leading-[1.15] text-foreground">Assignment answer</h1>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-strong">
          <SubmissionStatusBadge status={submission.status} />
          submitted {dateFormatter.format(submission.submittedAt)}
        </p>
      </div>

      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted">Student</dt>
          <dd>
            {user.firstName} {user.lastName} ·{" "}
            <Link className="text-brand font-semibold hover:text-brand-strong" href={`/admin/users?q=${encodeURIComponent(user.email)}`}>{user.email}</Link>
          </dd>
        </div>
        <div>
          <dt className="text-muted">Course / module / lesson</dt>
          <dd>
            {course.title} / {lesson.module.title} /{" "}
            <Link className="text-brand font-semibold hover:text-brand-strong" href={`/courses/${course.id}/lessons/${lesson.id}`}>{lesson.title}</Link>
          </dd>
        </div>
      </dl>

      <section>
        <h2 className="font-display text-2xl text-foreground">Assignment</h2>
        <p className="mt-2 whitespace-pre-line rounded-card bg-surface p-4 text-sm shadow-card">{assignment.taskText}</p>
      </section>
      <section>
        <h2 className="font-display text-2xl text-foreground">Student’s answer</h2>
        <pre className="mt-2 whitespace-pre-wrap break-words rounded-card bg-surface-muted p-4 font-mono text-sm">{submission.answerText}</pre>
      </section>

      <MarkReviewedButton submissionId={submission.id} reviewed={submission.status === "REVIEWED"} />
    </main>
  );
}
