import Link from "next/link";
import { ACCESS_DENIED_PARAM } from "@/lib/access-control";
import { requireUser } from "@/lib/auth-guards";
import { loadDashboardData, type DashboardCourse } from "@/lib/dashboard-data";
import { StreakBadge } from "./streak-badge";
import { alertClassName, cx } from "@/lib/ui-variants";

// Особистий кабінет студента — Епік 2 (docs/07-task-backlog.md):
// "Мої курси", "Завершені курси", "Отримані сертифікати". Профіль — /dashboard/profile.
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "long" });

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const user = await requireUser();
  const accessDenied = (await searchParams)[ACCESS_DENIED_PARAM] === "1";
  const { courses, certificates, loaded } = await loadDashboardData(user.id);

  const activeCourses = courses.filter((course) => course.status === "ACTIVE");
  const completedCourses = courses.filter((course) => course.status === "COMPLETED");
  const certificateByCourseId = new Map(
    certificates.map((certificate) => [certificate.courseId, certificate.certificateNumber]),
  );

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12">
      {accessDenied && (
        <p role="alert" className={cx(alertClassName("danger"), "mb-6")}>
          Access denied: this page is available to administrators only.
        </p>
      )}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <Link className="text-sm text-brand underline" href="/dashboard/profile">
          Profile and settings
        </Link>
      </div>
      <p className="mt-2 text-sm text-muted">
        Welcome back, {user.firstName} {user.lastName}!
      </p>
      <StreakBadge userId={user.id} />
      {!loaded && (
        <p role="alert" className={cx(alertClassName("warning"), "mt-4")}>
          We could not load your data. Please refresh the page later.
        </p>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-semibold">My courses</h2>
        {activeCourses.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            You are not enrolled in any course yet.{" "}
            <Link className="text-brand underline" href="/catalog">
              Browse the catalog
            </Link>
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {activeCourses.map((course) => (
              <CourseCard key={course.enrollmentId} course={course} />
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Completed courses</h2>
        {completedCourses.length === 0 ? (
          <p className="mt-3 text-sm text-muted">You have not completed any courses yet.</p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {completedCourses.map((course) => (
              <CourseCard
                key={course.enrollmentId}
                course={course}
                certificateNumber={certificateByCourseId.get(course.courseId) ?? null}
              />
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Certificates earned</h2>
        {certificates.length === 0 ? (
          <p className="mt-3 text-sm text-muted">You have no certificates yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line rounded-control border border-line">
            {certificates.map((certificate) => (
              <li key={certificate.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm">
                <span className="font-medium">{certificate.courseTitle}</span>
                <span className="text-muted">№ {certificate.certificateNumber}</span>
                <span className="text-muted">{dateFormatter.format(certificate.issuedAt)}</span>
                <Link
                  className="ml-auto text-brand underline"
                  href={`/certificates/${encodeURIComponent(certificate.certificateNumber)}`}
                >
                  View
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function CourseCard({
  course,
  certificateNumber = null,
}: {
  course: DashboardCourse;
  certificateNumber?: string | null;
}) {
  const { progress } = course;
  const continueHref = progress.nextLessonId
    ? `/courses/${course.courseId}/lessons/${progress.nextLessonId}`
    : `/courses/${course.courseId}`;

  return (
    <li className="flex flex-col overflow-hidden rounded-control border border-line">
      {course.imageUrl ? (
        // Довільні зовнішні URL з адмінки: next/image вимагав би переліку доменів у next.config.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={course.imageUrl} alt="" className="aspect-video w-full object-cover" />
      ) : (
        <div className="aspect-video w-full bg-surface-muted" aria-hidden />
      )}
      <div className="flex flex-1 flex-col gap-2 p-4 text-sm">
        <h3 className="text-base font-semibold">
          <Link href={`/courses/${course.courseId}`}>{course.title}</Link>
        </h3>
        {course.instructorName && <p className="text-muted">{course.instructorName}</p>}
        <p className="text-muted">Started: {dateFormatter.format(course.enrolledAt)}</p>
        <div>
          <div className="flex justify-between">
            <span>Progress</span>
            <span>{progress.percent}%</span>
          </div>
          <div
            role="progressbar"
            aria-label={`Progress in “${course.title}”`}
            aria-valuenow={progress.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-1 h-2 rounded-control bg-neutral-200"
          >
            <div className="h-2 rounded-control bg-brand" style={{ width: `${progress.percent}%` }} />
          </div>
        </div>
        <p className="text-muted">
          Modules completed: {progress.completedModules} of {progress.totalModules}
        </p>
        {course.status === "COMPLETED" && (
          <p className="text-success">
            Course completed.{" "}
            {certificateNumber && (
              <Link className="underline" href={`/certificates/${encodeURIComponent(certificateNumber)}`}>
                Certificate
              </Link>
            )}
          </p>
        )}
        <Link
          className="mt-auto inline-block rounded-control bg-brand px-3 py-2 text-center font-medium text-white"
          href={continueHref}
        >
          {course.status === "COMPLETED" || !progress.nextLessonId ? "View course" : "Continue learning"}
        </Link>
      </div>
    </li>
  );
}
