import Link from "next/link";
import { notFound } from "next/navigation";
import { loadAdminUserProfile } from "@/lib/admin-users-data";
import { requireAdmin } from "@/lib/auth-guards";

// Профіль користувача для адміністратора (ТЗ, розділ 17: «переглядати профіль»).
// Зміна ролі та блокування — у списку /admin/users.
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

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
      <Link className="text-sm text-brand font-semibold hover:text-brand-strong" href={`/admin/users?q=${encodeURIComponent(user.email)}`}>
        ← Back to users
      </Link>
      <section className="flex flex-wrap items-center gap-4">
        {user.avatarUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- довільний URL аватара, без next/image-конфігурації доменів
          <img src={user.avatarUrl} alt="" className="h-16 w-16 rounded-full object-cover" />
        )}
        <div>
          <h1 className="font-display text-[32px] leading-[1.15] text-foreground">{user.firstName} {user.lastName}</h1>
          <p className="text-muted-strong">{user.email}</p>
          <p className="text-sm text-muted">
            {user.role === "ADMIN" ? "Administrator" : "Student"} · {user.isBlocked ? "Blocked" : "Active"} · registered {dateFormatter.format(user.createdAt)}
          </p>
        </div>
      </section>

      <dl className="grid gap-3 text-sm sm:grid-cols-3 lg:grid-cols-6">
        {[
          ["Courses", learning.enrolled],
          ["Completed", learning.completed],
          ["In progress", learning.inProgress],
          ["Test attempts", user._count.testAttempts],
          ["Assignment answers", user._count.assignmentAnswers],
          ["Reviews", user._count.reviews],
        ].map(([label, value]) => (
          <div key={label} className="rounded-card bg-surface shadow-card p-3">
            <dt className="text-muted">{label}</dt>
            <dd className="text-xl font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <section>
        <h2 className="font-display text-2xl text-foreground">Courses</h2>
        {user.enrollments.length === 0 ? (
          <p className="mt-2 text-sm text-muted">This user is not enrolled in any courses yet.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line-soft text-sm">
            {user.enrollments.map((enrollment) => (
              <li key={enrollment.course.id} className="flex flex-wrap justify-between gap-2 py-2">
                <Link className="text-brand font-semibold hover:text-brand-strong" href={`/courses/${enrollment.course.id}`}>{enrollment.course.title}</Link>
                <span className="text-muted-strong">
                  {enrollment.status === "COMPLETED" ? "Completed" : "Learning"} · {percentByCourse.get(enrollment.course.id) ?? 0}% · of {dateFormatter.format(enrollment.enrolledAt)}{enrollment.paymentStatus === "DEMO_PAID" ? " · demo payment" : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl text-foreground">Certificates</h2>
        {user.certificates.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No certificates.</p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm">
            {user.certificates.map((certificate) => (
              <li key={certificate.certificateNumber}>
                <Link className="text-brand font-semibold hover:text-brand-strong" href={`/certificates/${certificate.certificateNumber}`}>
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
