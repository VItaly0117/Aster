import { z } from "zod";
import "./zod-config";

// Спільні zod-поля для адмін-форм (Епіки 3, 13–14). Форми приходять як FormData:
// порожній рядок у необов'язковому полі означає «не задано» (null).

/** Optional http(s) URL; empty or whitespace-only input -> null. */
export function optionalHttpUrl(message = "Вкажіть посилання, що починається з http:// або https://") {
  return z
    .unknown()
    .transform((value) => (typeof value === "string" ? value.trim() : ""))
    .transform((value) => (value === "" ? null : value))
    .pipe(z.url({ protocol: /^https?$/, error: message }).max(2048, { error: "Посилання задовге" }).nullable());
}

/** Required trimmed text with inner whitespace collapsed. */
export function requiredText(label: string, min: number, max: number) {
  return z
    .unknown()
    .transform((value) => (typeof value === "string" ? value.trim() : ""))
    .pipe(
      z
        .string()
        .min(1, { error: `Вкажіть ${label}` })
        .min(min, { error: `Мінімум ${min} символів` })
        .max(max, { error: `Максимум ${max} символів` }),
    );
}

/** Optional id from a <select>; "" -> null. */
export const optionalId = z
  .unknown()
  .transform((value) => (typeof value === "string" && value.trim() !== "" ? value.trim() : null));

/** Integer from a text input within [min, max]. */
export function integerField(label: string, min: number, max: number) {
  return z
    .unknown()
    .transform((value) => (typeof value === "string" ? value.trim() : ""))
    .pipe(
      z
        .string()
        .regex(/^-?\d+$/, { error: `${label}: вкажіть ціле число` })
        .transform(Number)
        .pipe(
          z
            .number()
            .min(min, { error: `${label}: не менше ${min}` })
            .max(max, { error: `${label}: не більше ${max}` }),
        ),
    );
}
