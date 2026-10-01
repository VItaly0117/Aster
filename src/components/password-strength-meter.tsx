import { evaluatePasswordStrength } from "@/lib/password-strength";

// Індикатор надійності пароля (порада користувачу, не заміна серверної валідації).
// Оцінка рахується чистою функцією src/lib/password-strength.ts.

const BAR_COLORS = ["bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-lime-500", "bg-green-600"] as const;

export function PasswordStrengthMeter({ password, userInputs = [] }: { password: string; userInputs?: string[] }) {
  if (password === "") {
    return null;
  }
  const { score, label, suggestions } = evaluatePasswordStrength(password, userInputs);
  const color = BAR_COLORS[score];

  return (
    <div className="mt-2" data-testid="password-strength">
      {/* Чотири сегменти: заповнені мають колір оцінки; текстову мітку озвучуємо екранним читачам. */}
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={`h-1.5 flex-1 rounded ${segment <= score || (score === 0 && segment === 1) ? color : "bg-neutral-200 dark:bg-neutral-700"}`}
          />
        ))}
      </div>
      <p className="mt-1 text-sm text-neutral-700 dark:text-neutral-200" aria-live="polite">
        Надійність пароля: <strong>{label}</strong>
      </p>
      {suggestions.length > 0 && (
        <ul className="mt-1 list-disc pl-5 text-xs text-neutral-600 dark:text-neutral-300">
          {suggestions.map((suggestion) => (
            <li key={suggestion}>{suggestion}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
