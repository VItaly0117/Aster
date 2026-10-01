import Link from "next/link";
import { notFound } from "next/navigation";
import { loadAdminUserProfile } from "@/lib/admin-users-data";
import { requireAdmin } from "@/lib/auth-guards";

// Профіль користувача для адміністратора (ТЗ, розділ 17: «переглядати профіль»).
// Зміна ролі та блокування — у списку /admin/users.
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("uk-UA", { dateStyle: "medium" });

export default async function AdminUserProfilePage({ params }: PageProps<"/admin/users/[userId]">) {
  await requireAdmin();
  const { userId } = await params;
  const profile = await loadAdminUserProfile(userId);
  if (!profile) {
    notFound();
  }
  const { user, learning } = profile;
  const percentByCourse = new Map(learning.courses.map((course) => [course.courseId, course.percent]));

  return (
    <main className="space-y-8">
      <Link className="text-sm text-blue-600 underline" href={`/admin/users?q=${encodeURIComponent(user.email)}`}>
        ← До списку користувачів
      </Link>
      <section className="flex flex-wrap items-center gap-4">
        {user.avatarUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- довільний URL аватара, без next/image-конфігурації доменів
          <img src={user.avatarUrl} alt="" className="h-16 w-16 rounded-full object-cover" />
        )}
        <div>
          <h1 className="text-2xl font-semibold">{user.firstName} {user.lastName}</h1>
          <p className="text-neutral-600">{user.email}</p>
          <p className="text-sm text-neutral-500">
            {user.role === "ADMIN" ? "Адміністратор" : "Студент"} · {user.isBlocked ? "Заблокований" : "Активний"} ·
            зареєстровано {dateFormatter.format(user.createdAt)}
          </p>
        </div>
      </section>

      <dl className="grid gap-3 text-sm sm:grid-cols-3 lg:grid-cols-6">
        {[
          ["Курсів", learning.enrolled],
          ["Завершено", learning.completed],
          ["У процесі", learning.inProgress],
          ["Спроб тестів", user._count.testAttempts],
          ["Відповідей на завдання", user._count.assignmentAnswers],
          ["Відгуків", user._count.reviews],
        ].map(([label, value]) => (
          <div key={label} className="rounded border border-neutral-200 p-3">
            <dt className="text-neutral-500">{label}</dt>
            <dd className="text-xl font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <section>
        <h2 className="text-lg font-semibold">Курси</h2>
        {user.enrollments.length === 0 ? (
          <p className="mt-2 text-sm text-neutral-500">Користувач ще не записаний на курси.</p>
        ) : (
          <ul className="mt-2 divide-y divide-neutral-100 text-sm">
            {user.enrollments.map((enrollment) => (
              <li key={enrollment.course.id} className="flex flex-wrap justify-between gap-2 py-2">
                <Link className="text-blue-600 underline" href={`/courses/${enrollment.course.id}`}>{enrollment.course.title}</Link>
                <span className="text-neutral-600">
                  {enrollment.status === "COMPLETED" ? "Завершено" : "Навчається"} · {percentByCourse.get(enrollment.course.id) ?? 0}% ·
                  з {dateFormatter.format(enrollment.enrolledAt)}{enrollment.paymentStatus === "DEMO_PAID" ? " · демо-оплата" : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold">Сертифікати</h2>
        {user.certificates.length === 0 ? (
          <p className="mt-2 text-sm text-neutral-500">Сертифікатів немає.</p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm">
            {user.certificates.map((certificate) => (
              <li key={certificate.certificateNumber}>
                <Link className="text-blue-600 underline" href={`/certificates/${certificate.certificateNumber}`}>
                  {certificate.certificateNumber}
                </Link>{" "}
                — {certificate.course.title}, {dateFormatter.format(certificate.issuedAt)}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
