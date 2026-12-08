import Image from "next/image";
import Link from "next/link";
import { Award, BookOpen, GraduationCap, Play } from "lucide-react";
import { ImagePlaceholder } from "@/components/image-placeholder";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel } from "@/components/ui/page";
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
  const query = await searchParams;
  const accessDenied = query[ACCESS_DENIED_PARAM] === "1";
  const tab = query.tab === "completed" ? "completed" : "enrolled";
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

  const resume = activeCourses.find((course) => course.progress.nextLessonId) ?? null;
  const shown = tab === "completed" ? completedCourses : activeCourses;

  return (
    <>
      {accessDenied && (
        <Alert tone="danger" className="mb-6">
          Access denied: this page is available to administrators only.
        </Alert>
      )}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-brand">Your learning space</p>
          <h1 className="font-display text-4xl leading-[1.1] text-brand sm:text-5xl">Welcome back, {user.firstName}.</h1>
          <p className="text-sm text-muted">A little progress today. A little more possibility tomorrow.</p>
        </div>
        <Link className={buttonClassName({ variant: "secondary" })} href="/catalog">
          Explore courses
        </Link>
      </header>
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

      {resume && (
        <Panel as="div" className="mt-6 flex flex-col gap-5 bg-brand-soft p-6 shadow-none sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-brand">Pick up where you left off</p>
            <p className="font-display text-2xl leading-tight text-foreground">{resume.title}</p>
            <p className="text-sm text-muted-strong">{resume.progress.percent}% complete</p>
          </div>
          <Link className={buttonClassName({ size: "lg" })} href={`/courses/${resume.courseId}/lessons/${resume.progress.nextLessonId}`}>
            Continue learning
            <Play aria-hidden="true" className="size-4" />
          </Link>
        </Panel>
      )}

      <section className="mt-10" aria-labelledby="my-courses-heading">
        <h2 id="my-courses-heading" className="font-display text-3xl text-foreground">My courses</h2>
        <nav aria-label="Course status" className="mt-4 flex gap-1 rounded-full bg-surface p-1.5 text-sm shadow-card">
          {[
            ["enrolled", `Enrolled (${activeCourses.length})`, "/dashboard"],
            ["completed", `Completed (${completedCourses.length})`, "/dashboard?tab=completed"],
          ].map(([key, label, href]) => (
            <Link
              key={key}
              href={href}
              aria-current={tab === key ? "page" : undefined}
              className={tab === key ? "rounded-full bg-brand-soft px-5 py-2.5 font-semibold text-brand" : "rounded-full px-5 py-2.5 text-muted hover:text-brand"}
            >
              {label}
            </Link>
          ))}
        </nav>
        {shown.length === 0 ? (
          <EmptyState
            className="mt-5"
            title={tab === "completed" ? "You have not completed any courses yet." : "You are not enrolled in any course yet."}
            action={
              tab === "enrolled" ? (
                <Link className={buttonClassName()} href="/catalog">
                  Browse the catalog
                </Link>
              ) : undefined
            }
          />
        ) : (
          <ul className="mt-5 flex flex-col gap-4">
            {shown.map((course) => (
              <CourseCard
                key={course.enrollmentId}
                course={course}
                certificateNumber={tab === "completed" ? (certificateByCourseId.get(course.courseId) ?? null) : null}
              />
            ))}
          </ul>
        )}
      </section>

      <section id="certificates" className="mt-12 scroll-mt-6" aria-labelledby="certificates-heading">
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
    </>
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
    <li data-reveal className="flex flex-col gap-4 rounded-card bg-surface p-4 shadow-card sm:flex-row sm:items-center">
      <div className="relative h-[124px] shrink-0 overflow-hidden rounded-[12px] sm:w-[180px]">
        {course.imageUrl ? (
          <Image alt="" className="object-cover" fill sizes="180px" src={course.imageUrl} unoptimized={/^https?:/.test(course.imageUrl)} />
        ) : (
          <ImagePlaceholder category={course.title} seed={course.courseId} />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 text-sm">
        <h3 className="font-display text-xl leading-[1.2] text-foreground">
          <Link className="hover:text-brand" href={`/courses/${course.courseId}`}>
            {course.title}
          </Link>
        </h3>
        {course.instructorName && <p className="text-[13px] text-muted">{course.instructorName}</p>}
        <div className="flex items-center justify-between gap-3 text-xs text-muted">
          <span>
            Modules completed: {progress.completedModules} of {progress.totalModules}
          </span>
          <span className="font-semibold text-brand">{progress.percent}% complete</span>
        </div>
        <ProgressBar label={`Progress in “${course.title}”`} value={progress.percent} />
        <p className="text-xs text-muted">
          Started {dateFormatter.format(course.enrolledAt)}
          {course.status === "COMPLETED" && certificateNumber && (
            <>
              {" · "}
              <Link className="font-semibold text-success underline" href={`/certificates/${encodeURIComponent(certificateNumber)}`}>
                Certificate
              </Link>
            </>
          )}
        </p>
      </div>
      <Link className={buttonClassName({ variant: "secondary" })} href={continueHref}>
        {course.status === "COMPLETED" || !progress.nextLessonId ? "View course" : "Continue learning"}
      </Link>
    </li>
  );
}
