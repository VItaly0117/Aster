import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Страж дизайн-токенів: кольори й радіуси мають іти через семантичні класи (див. @theme у globals.css).
// Сирі класи палітри Tailwind, для яких є токен, повертати не можна: інакше нові макети доведеться
// застосовувати правкою сотень класів, а не зміною значень токенів.

const RAW_TO_TOKEN: Record<string, string> = {
  "bg-blue-600": "bg-brand",
  "text-blue-600": "text-brand",
  "bg-blue-700": "bg-brand-strong",
  "text-blue-700": "text-brand-strong",
  "text-neutral-500": "text-muted",
  "text-neutral-600": "text-muted-strong",
  "text-slate-500": "text-muted",
  "text-slate-600": "text-muted-strong",
  "border-neutral-100": "border-line-soft",
  "border-neutral-200": "border-line",
  "border-neutral-300": "border-line-strong",
  "border-slate-200": "border-line",
  "border-slate-300": "border-line-strong",
  "divide-neutral-100": "divide-line-soft",
  "divide-neutral-200": "divide-line",
  "bg-neutral-100": "bg-surface-muted",
  "text-red-700": "text-danger",
  "bg-red-50": "bg-danger-soft",
  "border-red-300": "border-danger-line",
  "text-green-700": "text-success",
  "bg-green-50": "bg-success-soft",
  "text-yellow-800": "text-warning",
  "bg-yellow-50": "bg-warning-soft",
};

const ROOT = path.resolve(__dirname, "..");

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.(tsx?|css)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [full] : [];
  });
}

describe("дизайн-токени", () => {
  it("у коді немає сирих класів палітри, для яких є семантичний токен", () => {
    const violations: string[] = [];
    for (const file of sourceFiles(ROOT)) {
      const text = readFileSync(file, "utf8");
      for (const [raw, token] of Object.entries(RAW_TO_TOKEN)) {
        const pattern = new RegExp(`(?<![\\w-])${raw}(?![\\w/-])`);
        if (pattern.test(text)) violations.push(`${path.relative(ROOT, file)}: ${raw} → ${token}`);
      }
    }
    expect(violations, `Використайте токени замість сирих класів:\n${violations.join("\n")}`).toEqual([]);
  });

  it("globals.css визначає всі семантичні токени кольору", () => {
    const css = readFileSync(path.join(ROOT, "app/globals.css"), "utf8");
    const names = [
      "brand", "brand-strong", "brand-soft", "brand-fill", "brand-fill-strong", "surface", "band", "muted", "muted-strong", "surface-muted",
      "line-soft", "line", "line-strong", "danger", "danger-soft", "danger-line",
      "success", "success-soft", "warning", "warning-soft", "star", "night", "night-muted",
    ];
    for (const name of names) expect(css, `--color-${name}`).toMatch(new RegExp(`--color-${name}:`));
    expect(css).toMatch(/--radius-control:/);
    expect(css).toMatch(/--radius-card:/);
    expect(css).toMatch(/--radius-panel:/);
    expect(css).toMatch(/--shadow-card:/);
    expect(css).toMatch(/--shadow-float:/);
  });
});
