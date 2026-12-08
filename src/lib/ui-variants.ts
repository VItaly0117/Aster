/** Об'єднує CSS класи, відкидаючи порожні значення та дублікати. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  // Використовуємо Set, щоб запобігти конфліктам специфічності через багаторазове застосування тих самих утиліт Tailwind
  const classes = parts
    .filter((part): part is string => Boolean(part))
    .flatMap((part) => part.split(/\s+/))
    .filter(Boolean);

  return Array.from(new Set(classes)).join(" ");
}

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const BUTTON_BASE = "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";

// Словники констант замість switch/case гарантують константний час доступу (O(1)) та зменшують цикломатичну складність
const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-brand-fill text-white hover:bg-brand-fill-strong",
  secondary: "border border-line-strong bg-surface hover:bg-surface-muted",
  danger: "border border-danger-line bg-surface text-danger hover:bg-danger-soft",
  ghost: "text-brand hover:bg-brand-soft",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  lg: "px-6 py-3.5 text-sm",
  md: "px-4.5 py-2.5 text-[13px]",
  sm: "px-3 py-1.5 text-xs",
};

/** Генерує стилі для компонента Button на основі обраного варіанту та розміру. */
export function buttonClassName(options?: { variant?: ButtonVariant; size?: ButtonSize; fullWidth?: boolean }): string {
  // Значення за замовчуванням дозволяють використовувати функцію без передачі об'єкта параметрів
  const variant = options?.variant ?? "primary";
  const size = options?.size ?? "md";

  return cx(
    BUTTON_BASE,
    BUTTON_VARIANTS[variant],
    BUTTON_SIZES[size],
    options?.fullWidth ? "w-full" : undefined
  );
}

export type AlertTone = "info" | "success" | "warning" | "danger";

const ALERT_BASE = "rounded-control px-3 py-2 text-sm";

const ALERT_TONES: Record<AlertTone, string> = {
  info: "bg-brand-soft text-brand-strong",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

/** Повертає список класів для сповіщення відповідного тону. */
export function alertClassName(tone: AlertTone): string {
  return cx(ALERT_BASE, ALERT_TONES[tone]);
}

export type BadgeTone = "neutral" | "brand" | "success" | "warning" | "danger";

const BADGE_BASE = "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium";

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: "bg-surface-muted text-muted-strong",
  brand: "bg-brand-soft text-brand-strong",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

/** Повертає список класів для бейджа згідно з обраним семантичним тоном. */
export function badgeClassName(tone: BadgeTone): string {
  return cx(BADGE_BASE, BADGE_TONES[tone]);
}
