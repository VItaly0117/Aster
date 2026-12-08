import Link from "next/link";
import { Award, BookOpen, GraduationCap } from "lucide-react";
import { ImagePlaceholder } from "@/components/image-placeholder";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading, PageShell, Panel } from "@/components/ui/page";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ACCESS_DENIED_PARAM } from "@/lib/access-control";
import { requireUser } from "@/lib/auth-guards";
import { loadDashboardData, type DashboardCourse } from "@/lib/dashboard-data";
import { buttonClassName } from "@/lib/ui-variants";
import { StreakBadge } from "./streak-badge";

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
  const stats = [
    { label: "Courses in progress", value: activeCourses.length, icon: BookOpen },
    { label: "Courses completed", value: completedCourses.length, icon: GraduationCap },
    { label: "Certificates earned", value: certificates.length, icon: Award },
  ];

  return (
    <PageShell width="wide">
      {accessDenied && (
        <Alert tone="danger" className="mb-6">
          Access denied: this page is available to administrators only.
        </Alert>
      )}
      <PageHeading
        eyebrow="Dashboard"
        title="Dashboard"
        description={`Welcome back, ${user.firstName} ${user.lastName}!`}
        actions={
          <Link className={buttonClassName({ variant: "secondary" })} href="/dashboard/profile">
            Profile and settings
          </Link>
        }
      />
      <StreakBadge userId={user.id} />
      {!loaded && (
        <Alert tone="warning" className="mt-4">
          We could not load your data. Please refresh the page later.
        </Alert>
      )}

      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <li key={label} data-reveal className="flex items-center gap-4 rounded-card bg-surface p-5 shadow-card">
            <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-[14px] bg-brand-soft text-brand">
              <Icon className="size-5" />
            </span>
            <div>
              <p className="font-display text-3xl leading-none text-foreground">{value}</p>
              <p className="mt-1 text-xs text-muted">{label}</p>
            </div>
          </li>
        ))}
      </ul>

      <section className="mt-12" aria-labelledby="my-courses-heading">
        <h2 id="my-courses-heading" className="font-display text-3xl text-foreground">My courses</h2>
        {activeCourses.length === 0 ? (
          <EmptyState
            className="mt-5"
            title="You are not enrolled in any course yet."
            action={
              <Link className={buttonClassName()} href="/catalog">
                Browse the catalog
              </Link>
            }
          />
        ) : (
          <ul className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {activeCourses.map((course) => (
              <CourseCard key={course.enrollmentId} course={course} />
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12" aria-labelledby="completed-heading">
        <h2 id="completed-heading" className="font-display text-3xl text-foreground">Completed courses</h2>
        {completedCourses.length === 0 ? (
          <EmptyState className="mt-5" title="You have not completed any courses yet." />
        ) : (
          <ul className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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

      <section className="mt-12" aria-labelledby="certificates-heading">
        <h2 id="certificates-heading" className="font-display text-3xl text-foreground">Certificates earned</h2>
        {certificates.length === 0 ? (
          <EmptyState className="mt-5" title="You have no certificates yet." />
        ) : (
          <Panel as="div" className="mt-5 p-0">
            <ul className="divide-y divide-line-soft">
              {certificates.map((certificate) => (
                <li key={certificate.id} className="flex flex-wrap items-center gap-x-5 gap-y-1 px-6 py-4 text-sm">
                  <span className="font-semibold text-foreground">{certificate.courseTitle}</span>
                  <span className="text-muted">№ {certificate.certificateNumber}</span>
                  <span className="text-muted">{dateFormatter.format(certificate.issuedAt)}</span>
                  <Link
                    className="ml-auto font-semibold text-brand hover:text-brand-strong"
                    href={`/certificates/${encodeURIComponent(certificate.certificateNumber)}`}
                  >
                    View
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </section>
    </PageShell>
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
    <li data-reveal className="flex flex-col gap-3.5 rounded-card bg-surface p-3 shadow-card">
      <div className="relative h-[140px] overflow-hidden rounded-[12px]">
        {course.imageUrl ? (
          // Довільні зовнішні URL з адмінки: next/image вимагав би переліку доменів у next.config.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={course.imageUrl} alt="" className="size-full object-cover" />
        ) : (
          <ImagePlaceholder category={course.title} seed={course.courseId} />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 px-2 pb-2 text-sm">
        <h3 className="font-display text-[22px] leading-[1.2] text-foreground">
          <Link className="hover:text-brand" href={`/courses/${course.courseId}`}>
            {course.title}
          </Link>
        </h3>
        {course.instructorName && <p className="text-[13px] text-muted">{course.instructorName}</p>}
        <p className="text-xs text-muted">Started: {dateFormatter.format(course.enrolledAt)}</p>
        <div>
          <div className="mb-1.5 flex justify-between text-xs text-muted">
            <span>Progress</span>
            <span className="font-semibold text-foreground">{progress.percent}%</span>
          </div>
          <ProgressBar label={`Progress in “${course.title}”`} value={progress.percent} />
        </div>
        <p className="text-xs text-muted">
          Modules completed: {progress.completedModules} of {progress.totalModules}
        </p>
        {course.status === "COMPLETED" && (
          <p className="text-xs font-semibold text-success">
            Course completed.{" "}
            {certificateNumber && (
              <Link className="underline" href={`/certificates/${encodeURIComponent(certificateNumber)}`}>
                Certificate
              </Link>
            )}
          </p>
        )}
        <Link className={`${buttonClassName({ fullWidth: true })} mt-auto`} href={continueHref}>
          {course.status === "COMPLETED" || !progress.nextLessonId ? "View course" : "Continue learning"}
        </Link>
      </div>
    </li>
  );
}
