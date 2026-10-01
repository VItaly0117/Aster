import { canDeleteContent, type ContentDeleteInput } from "@/lib/content-rules";
import { ConfirmDeleteForm } from "./content-forms";

// Спільна частина сторінок підтвердження видалення модуля/уроку: пояснює наслідки каскаду.
// Server Action ще раз перевіряє правило в транзакції під блокуванням рядка.
export function DeleteImpact({
  kind,
  courseId,
  id,
  impact,
  cascadeNote,
}: {
  kind: "module" | "lesson";
  courseId: string;
  id: string;
  impact: ContentDeleteInput;
  cascadeNote: string;
}) {
  const rule = canDeleteContent(kind, impact);
  if (!rule.ok) {
    return (
      <p role="alert" className="mt-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
        {rule.message}
      </p>
    );
  }
  return (
    <div className="mt-4 space-y-4">
      <p className="text-sm">Студенти ще не проходили цей вміст. {cascadeNote} Дію не можна скасувати.</p>
      <ConfirmDeleteForm kind={kind} courseId={courseId} id={id} />
    </div>
  );
}
