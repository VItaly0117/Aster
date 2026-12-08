import { loadInstructorsWithCounts } from "@/lib/admin-courses-data";
import { DeleteInstructorButton, InstructorForm } from "./instructor-forms";
import { alertClassName, cx } from "@/lib/ui-variants";

// Довідник викладачів — Епік 14: додавання, редагування, видалення (лише без курсів).
export const dynamic = "force-dynamic";

export default async function AdminInstructorsPage() {
  let instructors: Awaited<ReturnType<typeof loadInstructorsWithCounts>> | null = null;
  try {
    instructors = await loadInstructorsWithCounts();
  } catch (error) {
    console.error("[admin/instructors] Failed to load instructors:", error);
  }

  return (
    <main className="max-w-3xl">
      <h1 className="font-display text-[32px] leading-[1.15] text-foreground">Instructors</h1>
      <section className="mt-4 rounded-card bg-surface shadow-card p-4">
        <h2 className="mb-3 font-semibold">New instructor</h2>
        <InstructorForm />
      </section>

      {instructors === null ? (
        <p role="alert" className={cx(alertClassName("warning"), "mt-4")}>
          We could not load the instructors. Please refresh the page later.
        </p>
      ) : instructors.length === 0 ? (
        <p className="mt-6 text-sm text-muted">There are no instructors yet.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {instructors.map((instructor) => (
            <li key={instructor.id} className="rounded-card bg-surface shadow-card p-4">
              <details>
                <summary className="cursor-pointer">
                  <span className="font-medium">{instructor.fullName}</span>{" "}
                  <span className="text-sm text-muted">· Courses: {instructor._count.courses}</span>
                </summary>
                <div className="mt-3 space-y-3">
                  <InstructorForm instructor={instructor} />
                  <DeleteInstructorButton instructorId={instructor.id} />
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
