import Link from "next/link";
import { ACCESS_DENIED_PARAM } from "@/lib/access-control";
import { requireUser } from "@/lib/auth-guards";
import { loadDashboardData, type DashboardCourse } from "@/lib/dashboard-data";
import { StreakBadge } from "./streak-badge";

// Особистий кабінет студента — Епік 2 (docs/07-task-backlog.md):
// "Мої курси", "Завершені курси", "Отримані сертифікати". Профіль — /dashboard/profile.
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("uk-UA", { dateStyle: "long" });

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
        <p role="alert" className="mb-6 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          Доступ заборонено: ця сторінка доступна лише адміністраторам.
        </p>
      )}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-semibold">Особистий кабінет</h1>
        <Link className="text-sm text-blue-600 underline" href="/dashboard/profile">
          Профіль і налаштування
        </Link>
      </div>
      <p className="mt-2 text-sm text-neutral-500">
        Вітаємо, {user.firstName} {user.lastName}!
      </p>
      <StreakBadge userId={user.id} />
      {!loaded && (
        <p role="alert" className="mt-4 rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
          Не вдалося завантажити дані. Спробуйте оновити сторінку пізніше.
        </p>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Мої курси</h2>
        {activeCourses.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500">
            Ви ще не записані на жоден курс.{" "}
            <Link className="text-blue-600 underline" href="/catalog">
              Перейти до каталогу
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
        <h2 className="text-xl font-semibold">Завершені курси</h2>
        {completedCourses.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500">Завершених курсів поки немає.</p>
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
        <h2 className="text-xl font-semibold">Отримані сертифікати</h2>
        {certificates.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500">Сертифікатів поки немає.</p>
        ) : (
          <ul className="mt-4 divide-y divide-neutral-200 rounded border border-neutral-200">
            {certificates.map((certificate) => (
              <li key={certificate.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm">
                <span className="font-medium">{certificate.courseTitle}</span>
                <span className="text-neutral-500">№ {certificate.certificateNumber}</span>
                <span className="text-neutral-500">{dateFormatter.format(certificate.issuedAt)}</span>
                <Link
                  className="ml-auto text-blue-600 underline"
                  href={`/certificates/${encodeURIComponent(certificate.certificateNumber)}`}
                >
                  Переглянути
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
    <li className="flex flex-col overflow-hidden rounded border border-neutral-200">
      {course.imageUrl ? (
        // Довільні зовнішні URL з адмінки: next/image вимагав би переліку доменів у next.config.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={course.imageUrl} alt="" className="aspect-video w-full object-cover" />
      ) : (
        <div className="aspect-video w-full bg-neutral-100" aria-hidden />
      )}
      <div className="flex flex-1 flex-col gap-2 p-4 text-sm">
        <h3 className="text-base font-semibold">
          <Link href={`/courses/${course.courseId}`}>{course.title}</Link>
        </h3>
        {course.instructorName && <p className="text-neutral-500">{course.instructorName}</p>}
        <p className="text-neutral-500">Початок навчання: {dateFormatter.format(course.enrolledAt)}</p>
        <div>
          <div className="flex justify-between">
            <span>Прогрес</span>
            <span>{progress.percent}%</span>
          </div>
          <div
            role="progressbar"
            aria-label={`Прогрес курсу «${course.title}»`}
            aria-valuenow={progress.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-1 h-2 rounded bg-neutral-200"
          >
            <div className="h-2 rounded bg-blue-600" style={{ width: `${progress.percent}%` }} />
          </div>
        </div>
        <p className="text-neutral-500">
          Завершено модулів: {progress.completedModules} з {progress.totalModules}
        </p>
        {course.status === "COMPLETED" && (
          <p className="text-green-700">
            Курс завершено.{" "}
            {certificateNumber && (
              <Link className="underline" href={`/certificates/${encodeURIComponent(certificateNumber)}`}>
                Сертифікат
              </Link>
            )}
          </p>
        )}
        <Link
          className="mt-auto inline-block rounded bg-blue-600 px-3 py-2 text-center font-medium text-white"
          href={continueHref}
        >
          {course.status === "COMPLETED" || !progress.nextLessonId ? "Переглянути курс" : "Продовжити навчання"}
        </Link>
      </div>
    </li>
  );
}
