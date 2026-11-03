import { canDeleteContent, type ContentDeleteInput } from "@/lib/content-rules";
import { ConfirmDeleteForm } from "./content-forms";
import { alertClassName, cx } from "@/lib/ui-variants";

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
      <p role="alert" className={cx(alertClassName("danger"), "mt-4")}>
        {rule.message}
      </p>
    );
  }
  return (
    <div className="mt-4 space-y-4">
      <p className="text-sm">Students have not gone through this content yet. {cascadeNote} This action cannot be undone.</p>
      <ConfirmDeleteForm kind={kind} courseId={courseId} id={id} />
    </div>
  );
}
