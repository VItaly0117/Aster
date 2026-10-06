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
    console.error("[admin/instructors] Не вдалося завантажити викладачів:", error);
  }

  return (
    <main className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Викладачі</h1>
      <section className="mt-4 rounded-control border border-line p-4">
        <h2 className="mb-3 font-semibold">Новий викладач</h2>
        <InstructorForm />
      </section>

      {instructors === null ? (
        <p role="alert" className={cx(alertClassName("warning"), "mt-4")}>
          Не вдалося завантажити викладачів. Спробуйте оновити сторінку пізніше.
        </p>
      ) : instructors.length === 0 ? (
        <p className="mt-6 text-sm text-muted">Викладачів ще немає.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {instructors.map((instructor) => (
            <li key={instructor.id} className="rounded-control border border-line p-4">
              <details>
                <summary className="cursor-pointer">
                  <span className="font-medium">{instructor.fullName}</span>{" "}
                  <span className="text-sm text-muted">· курсів: {instructor._count.courses}</span>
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
