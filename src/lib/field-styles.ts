// Класи елементів форми в стилі Aster. Єдине місце: поля вводу, вибору, текстові області, підписи.
// Кольори й радіуси лише через токени (globals.css), щоб зміна дизайну була правкою токенів.

export const FIELD_LABEL_CLASS = "text-sm font-semibold leading-normal text-foreground";
export const FIELD_HINT_CLASS = "text-xs leading-normal text-muted";
export const FIELD_ERROR_CLASS = "text-xs leading-normal text-danger";

const CONTROL_BASE =
  "block w-full rounded-control border border-line-strong bg-surface px-4 py-2.5 text-sm leading-normal text-foreground " +
  "placeholder:text-muted hover:border-muted focus-visible:border-brand aria-invalid:border-danger disabled:bg-surface-muted disabled:opacity-60";

/** Поле вводу, select і textarea мають однаковий вигляд. */
export const FIELD_CONTROL_CLASS = CONTROL_BASE;
