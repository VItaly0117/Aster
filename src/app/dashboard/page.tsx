import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, BookOpen, GraduationCap, Play } from "lucide-react";
import { CountUp } from "@/components/count-up";
import { CourseTile } from "@/components/course-tile";
import { ImagePlaceholder } from "@/components/image-placeholder";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel } from "@/components/ui/page";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ProgressRing } from "@/components/ui/progress-ring";
import { ACCESS_DENIED_PARAM } from "@/lib/access-control";
import { requireUser } from "@/lib/auth-guards";
import { loadDashboardData, type DashboardCourse } from "@/lib/dashboard-data";
import { getHomeCourses } from "@/lib/home-data";
import { buttonClassName } from "@/lib/ui-variants";
import { CertificateCeremony } from "./certificate-ceremony";
import { StreakBadge } from "./streak-badge";

// Особий кабінет студента — Епік 2 (docs/07-task-backlog.md):
// "Мої курси", "Завершені курси", "Отримані сертифікати". Профіль — /dashboard/profile.
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const user = await requireUser();
  const query = await searchParams;
  const accessDenied = query[ACCESS_DENIED_PARAM] === "1";
  const tab = query.tab === "completed" ? "completed" : "enrolled";
  const [{ courses, certificates, loaded }, popularCourses] = await Promise.all([
    loadDashboardData(user.id),
    getHomeCourses("popular", 6),
  ]);

  const activeCourses = courses.filter((course) => course.status === "ACTIVE");
  const completedCourses = courses.filter((course) => course.status === "COMPLETED");
  const certificateByCourseId = new Map(
    certificates.map((certificate) => [certificate.courseId, certificate.certificateNumber]),
  );
  const enrolledCourseIds = new Set(courses.map((course) => course.courseId));
  const suggestedCourses = popularCourses.filter((course) => !enrolledCourseIds.has(course.id)).slice(0, 2);

  const stats = [
    { label: "courses in progress", value: activeCourses.length, icon: BookOpen },
    { label: "courses completed", value: completedCourses.length, icon: GraduationCap },
    { label: "certificates earned", value: certificates.length, icon: Award },
  ];

  const resume = activeCourses.find((course) => course.progress.nextLessonId) ?? null;
  const shown = tab === "completed" ? completedCourses : activeCourses;
  const studentFullName = `${user.firstName} ${user.lastName}`.trim();
  // ?certificate=<номер> ставить кнопка завершення останнього уроку: показуємо вручення лише свого сертифіката.
  const ceremony =
    typeof query.certificate === "string"
      ? (certificates.find((certificate) => certificate.certificateNumber === query.certificate) ?? null)
      : null;

  return (
    <div className="flex flex-col gap-7">
      {ceremony && (
        <CertificateCeremony
          certificateNumber={ceremony.certificateNumber}
          studentName={studentFullName}
          courseTitle={ceremony.courseTitle}
          issuedOn={dateFormatter.format(ceremony.issuedAt)}
        />
      )}
      {accessDenied && (
        <Alert tone="danger">
          Access denied: this page is available to administrators only.
        </Alert>
      )}
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-brand">Your learning space</p>
          <h1 className="font-display text-[32px] leading-[1.15] text-brand sm:text-[42px] sm:leading-[1.18]">
            Welcome back, {user.firstName}.
          </h1>
          <p className="text-sm text-muted">A little progress today. A little more possibility tomorrow.</p>
        </div>
        <Link className={`${buttonClassName({ variant: "secondary", size: "lg" })} w-fit sm:w-full lg:w-auto shrink-0`} href="/catalog">
          Explore courses
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </header>

      <StreakBadge userId={user.id} />

      {!loaded && (
        <Alert tone="warning">
          We could not load your data. Please refresh the page later.
        </Alert>
      )}

      <ul className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <li key={label} data-reveal className="flex items-center gap-4 rounded-card bg-surface p-[22px] shadow-card">
            <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-brand-soft text-brand">
              <Icon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="font-display text-[30px] leading-none text-foreground">
                <CountUp value={String(value)} />
              </p>
              <p className="mt-1 text-xs text-muted">{label}</p>
            </div>
          </li>
        ))}
      </ul>

      {resume && (
        <Panel as="div" className="flex flex-col gap-5 bg-brand-soft p-6 shadow-none sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-5">
            <ProgressRing value={resume.progress.percent} label={`${resume.title} progress`} />
            <div className="flex min-w-0 flex-col gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-brand">Pick up where you left off</p>
              <p className="font-display text-2xl leading-[1.18] text-foreground sm:text-[29px]">{resume.title}</p>
              <p className="text-[13px] text-muted">
                {resume.progress.completedLessons} of {resume.progress.totalLessons} lessons · {resume.progress.percent}% complete
              </p>
            </div>
          </div>
          <Link
            className={`${buttonClassName({ size: "lg" })} w-fit sm:w-full lg:w-auto shrink-0`}
            href={`/courses/${resume.courseId}/lessons/${resume.progress.nextLessonId}`}
          >
            Continue Learning
            <Play aria-hidden="true" className="size-4" />
          </Link>
        </Panel>
      )}

      <section className="flex flex-col gap-5" aria-labelledby="my-courses-heading">
        <h2 id="my-courses-heading" className="font-display text-2xl leading-[1.18] text-foreground sm:text-[30px]">
          My courses
        </h2>
        <nav aria-label="Course status" className="inline-flex w-fit gap-1 rounded-full bg-surface p-1.5 text-sm shadow-card sm:flex sm:w-full">
          {[
            ["enrolled", `Enrolled (${activeCourses.length})`, "/dashboard"],
            ["completed", `Completed (${completedCourses.length})`, "/dashboard?tab=completed"],
          ].map(([key, label, href]) => (
            <Link
              key={key}
              href={href}
              aria-current={tab === key ? "page" : undefined}
              className={
                tab === key
                  ? "rounded-full bg-brand-soft px-4 py-2.5 font-semibold text-brand sm:px-[18px]"
                  : "rounded-full px-4 py-2.5 text-muted hover:text-brand sm:px-[18px]"
              }
            >
              {label}
            </Link>
          ))}
        </nav>
        {shown.length === 0 ? (
          <EmptyState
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
          <ul className="flex flex-col gap-4">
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

      <section id="certificates" className="flex scroll-mt-6 flex-col gap-5" aria-labelledby="certificates-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="certificates-heading" className="font-display text-2xl leading-[1.18] text-foreground sm:text-[30px]">
            Good work, worth celebrating.
          </h2>
          {certificates.length > 0 && (
            <Link className="text-[13px] font-semibold text-brand hover:text-brand-strong" href="#certificates">
              {certificates.length} {certificates.length === 1 ? "certificate" : "certificates"} earned
            </Link>
          )}
        </div>
        {certificates.length === 0 ? (
          <EmptyState title="You have no certificates yet." />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {certificates.map((certificate) => (
              <li key={certificate.id}>
                <Link
                  href={`/certificates/${encodeURIComponent(certificate.certificateNumber)}`}
                  className="flex h-full flex-col items-center gap-2 rounded-[12px] border border-brand/30 bg-surface p-[22px] text-center transition hover:-translate-y-0.5 hover:shadow-card"
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-display text-[22px] leading-none text-brand">aster</span>
                    <Award aria-hidden="true" className="size-6 text-brand" />
                  </div>
                  <p className="text-[9px] uppercase tracking-wider text-muted">Certificate of completion</p>
                  <p className="text-[22px] leading-tight text-foreground">{studentFullName}</p>
                  <p className="text-[11px] text-muted">{certificate.courseTitle}</p>
                  <div className="mt-auto flex w-full items-center justify-between gap-2 pt-2.5">
                    <span className="text-xs text-brand">The Aster Learning Team</span>
                    <span className="text-[10px] text-muted">{dateFormatter.format(certificate.issuedAt)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {suggestedCourses.length > 0 && (
        <section className="flex flex-col gap-5" aria-labelledby="suggested-heading">
          <h2 id="suggested-heading" className="font-display text-2xl leading-[1.18] text-foreground sm:text-[30px]">
            Keep your curiosity going.
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {suggestedCourses.map((course) => (
              <CourseTile key={course.id} course={course} headingLevel="h3" />
            ))}
          </div>
        </section>
      )}
    </div>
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
  const actionLabel =
    course.status === "COMPLETED" || !progress.nextLessonId
      ? "View course"
      : progress.percent === 0
        ? "Start Learning"
        : "Continue Learning";

  return (
    <li data-reveal className="flex flex-col gap-4 rounded-card bg-surface p-4 shadow-card lg:flex-row lg:items-center lg:gap-6">
      <div className="relative h-[168px] w-full shrink-0 overflow-hidden rounded-[12px] lg:h-[124px] lg:w-[180px]">
        {course.imageUrl ? (
          <Image alt="" className="object-cover" fill sizes="(min-width: 1024px) 180px, 100vw" src={course.imageUrl} unoptimized={/^https?:/.test(course.imageUrl)} />
        ) : (
          <ImagePlaceholder category={course.title} seed={course.courseId} />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 text-sm">
        <h3 className="text-xl leading-[1.2] text-foreground sm:text-2xl">
          <Link className="hover:text-brand" href={`/courses/${course.courseId}`}>
            {course.title}
          </Link>
        </h3>
        {course.instructorName && <p className="text-xs text-muted">{course.instructorName}</p>}
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="text-muted">
            {progress.completedLessons} of {progress.totalLessons} lessons
          </span>
          <span className="font-semibold text-brand">{progress.percent}% complete</span>
        </div>
        <ProgressBar label={`Progress in “${course.title}”`} value={progress.percent} />
        <p className="text-[11px] text-muted">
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
      <Link className={`${buttonClassName({ variant: "secondary" })} w-full shrink-0 lg:w-auto`} href={continueHref}>
        {actionLabel}
      </Link>
    </li>
  );
}
