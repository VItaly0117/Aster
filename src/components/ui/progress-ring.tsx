import { CountUp } from "@/components/count-up";

const RADIUS = 34;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// Кільце прогресу: дуга закручується від нуля до відсотка (CSS), число в центрі рахується (CountUp).
export function ProgressRing({ value, label, size = 88 }: { value: number; label: string; size?: number }) {
  const percent = Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : 0;
  const offset = CIRCUMFERENCE * (1 - percent / 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 80 80" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="40" cy="40" r={RADIUS} fill="none" strokeWidth="7" className="stroke-surface" />
        <circle
          cx="40"
          cy="40"
          r={RADIUS}
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
          className="ring-fill stroke-brand"
          strokeDasharray={CIRCUMFERENCE}
          style={{ strokeDashoffset: offset, ["--ring-from" as string]: CIRCUMFERENCE }}
        />
      </svg>
      <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center font-display text-lg text-foreground">
        <CountUp value={`${percent}%`} />
      </span>
    </div>
  );
}
