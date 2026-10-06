"use client";

import { passwordMeterView } from "@/lib/password-strength";

const BAR_COLORS = ["bg-red-600", "bg-orange-500", "bg-yellow-500", "bg-lime-600", "bg-green-600"] as const;

/** Індикатор надійності пароля під полем. Лише підказка: правила пароля перевіряє сервер. */
export function PasswordStrengthMeter({ password, userInputs = [] }: { password: string; userInputs?: string[] }) {
  const view = passwordMeterView(password, userInputs);
  if (!view) {
    return null;
  }
  return (
    <div className="-mt-2 text-sm" aria-live="polite">
      <div className="h-1.5 rounded-control bg-neutral-200" aria-hidden>
        <div className={`h-1.5 rounded-control ${BAR_COLORS[view.score]}`} style={{ width: `${view.percent}%` }} />
      </div>
      <p className="mt-1 text-muted-strong">
        Надійність: <strong>{view.label}</strong>
        {view.hint && <span>. {view.hint}</span>}
      </p>
    </div>
  );
}
