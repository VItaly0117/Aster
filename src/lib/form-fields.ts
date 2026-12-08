import { z } from "zod";
import "./zod-config";

// Спільні zod-поля для адмін-форм (Епіки 3, 13–14). Форми приходять як FormData:
// порожній рядок у необов'язковому полі означає «не задано» (null).

/** Optional http(s) URL; empty or whitespace-only input -> null. */
export function optionalHttpUrl(message = "Enter a link that starts with http:// or https://") {
  return z
    .unknown()
    .transform((value) => (typeof value === "string" ? value.trim() : ""))
    .transform((value) => (value === "" ? null : value))
    .pipe(z.url({ protocol: /^https?$/, error: message }).max(2048, { error: "The link is too long" }).nullable());
}

/** Локальне зображення сайту (/images/...): так сид посилається на фото з public/. */
export const LOCAL_IMAGE_PATH = /^\/images\/(?:[\w-]+\/)*[\w-]+\.(?:jpe?g|png|webp|svg)$/i;

/** Optional image link: http(s) URL or a local /images/... path; empty -> null. */
export function optionalImageUrl(message = "Enter a link that starts with http:// or https://") {
  return z
    .unknown()
    .transform((value) => (typeof value === "string" ? value.trim() : ""))
    .transform((value) => (value === "" ? null : value))
    .pipe(
      z
        .union([
          z.string().regex(LOCAL_IMAGE_PATH),
          z.url({ protocol: /^https?$/, error: message }).max(2048, { error: "The link is too long" }),
        ], { error: message })
        .nullable(),
    );
}

/** Required trimmed text with inner whitespace collapsed. */
export function requiredText(label: string, min: number, max: number) {
  return z
    .unknown()
    .transform((value) => (typeof value === "string" ? value.trim() : ""))
    .pipe(
      z
        .string()
        .min(1, { error: `Enter ${label}` })
        .min(min, { error: `At least ${min} characters` })
        .max(max, { error: `At most ${max} characters` }),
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
        .regex(/^-?\d+$/, { error: `${label}: enter a whole number` })
        .transform(Number)
        .pipe(
          z
            .number()
            .min(min, { error: `${label}: at least ${min}` })
            .max(max, { error: `${label}: at most ${max}` }),
        ),
    );
}
