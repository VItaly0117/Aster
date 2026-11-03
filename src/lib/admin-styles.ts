import { FIELD_CONTROL_CLASS } from "./field-styles";
import { buttonClassName } from "./ui-variants";

// Спільні класи адмін-панелі в стилі Aster: кнопки, поля, таблиці. Кольори й радіуси лише з токенів.

export const ADMIN_BUTTON = buttonClassName();
export const ADMIN_BUTTON_SECONDARY = buttonClassName({ variant: "secondary" });
export const ADMIN_BUTTON_SM = buttonClassName({ variant: "secondary", size: "sm" });
export const ADMIN_BUTTON_DANGER_SM = buttonClassName({ variant: "danger", size: "sm" });
// Суцільна червона кнопка для остаточного видалення. Фон задано одним класом, без конфлікту з primary.
export const ADMIN_BUTTON_DANGER_SOLID =
  "inline-flex items-center justify-center gap-2 rounded-full bg-danger px-4.5 py-2.5 text-[13px] font-semibold text-white hover:opacity-90 disabled:pointer-events-none disabled:opacity-50";

/** Поле вводу в адмінці: компактніше за публічні форми, щоб фільтри вміщалися в один рядок. */
export const ADMIN_INPUT = `${FIELD_CONTROL_CLASS} !w-auto !py-2`;
