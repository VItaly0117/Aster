import { cx } from "@/lib/ui-variants";

// Індикатор прогресу з доступним іменем: label обов'язковий, бо без нього екранний читач не знає, що вимірюється.
export function ProgressBar({ value, label, className }: { value: number; label: string; className?: string }) {
  const percent = Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cx("h-2 w-full overflow-hidden rounded-full bg-surface-muted", className)}
    >
      <div className="h-full origin-left animate-[bar-grow_0.9s_ease-out] rounded-full bg-brand-fill" style={{ width: `${percent}%` }} />
    </div>
  );
}
