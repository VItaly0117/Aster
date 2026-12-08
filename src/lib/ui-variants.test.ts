import { describe, expect, it } from "vitest";
import { alertClassName, badgeClassName, buttonClassName, cx, type BadgeTone, type ButtonVariant } from "./ui-variants";

// Сирі класи палітри Tailwind заборонені: тільки семантичні токени (див. globals.css, @theme).
const RAW_PALETTE = /(?<![\w-])(?:[a-z-]+:)*(?:bg|text|border|ring|divide)-(?:blue|red|green|yellow|orange|amber|lime|neutral|slate|gray|zinc)-\d{2,3}\b/;
const classes = (value: string) => value.split(" ").filter(Boolean);

describe("cx", () => {
  it("склеює істинні рядки через один пробіл і відкидає false/null/undefined/порожні", () => {
    expect(cx("a", false, "b", null, undefined, "", "c")).toBe("a b c");
  });

  it("розбиває рядки з кількома класами, стискає пробіли й прибирає дублікати, зберігаючи порядок", () => {
    expect(cx("  a   b ", "b c", "a")).toBe("a b c");
  });

  it("без аргументів повертає порожній рядок", () => {
    expect(cx()).toBe("");
  });
});

describe("buttonClassName", () => {
  const variants: ButtonVariant[] = ["primary", "secondary", "danger", "ghost"];

  it("за замовчуванням — primary, md", () => {
    const c = classes(buttonClassName());
    expect(c).toContain("bg-brand-fill");
    expect(c).toContain("text-white");
    expect(c).toContain("rounded-full");
    expect(c).toContain("px-4.5");
  });

  it("primary має hover на brand-strong; secondary — межа line-strong; danger — токени danger", () => {
    expect(classes(buttonClassName({ variant: "primary" }))).toContain("hover:bg-brand-fill-strong");
    const secondary = classes(buttonClassName({ variant: "secondary" }));
    expect(secondary).toContain("border");
    expect(secondary).toContain("border-line-strong");
    expect(secondary).toContain("hover:bg-surface-muted");
    const danger = classes(buttonClassName({ variant: "danger" }));
    expect(danger).toContain("border-danger-line");
    expect(danger).toContain("text-danger");
    expect(danger).toContain("hover:bg-danger-soft");
  });

  it("sm компактніший за md, а lg просторіший (головна кнопка макета)", () => {
    const sm = classes(buttonClassName({ size: "sm" }));
    expect(sm).toContain("px-3");
    expect(sm).toContain("py-1.5");
    expect(sm).toContain("text-xs");
    expect(sm).not.toContain("px-4.5");
    const lg = classes(buttonClassName({ size: "lg" }));
    expect(lg).toContain("px-6");
    expect(lg).toContain("py-3.5");
    expect(lg).not.toContain("px-4.5");
  });

  it("fullWidth додає w-full", () => {
    expect(classes(buttonClassName({ fullWidth: true }))).toContain("w-full");
    expect(classes(buttonClassName())).not.toContain("w-full");
  });

  it("усі варіанти мають disabled-стан і не містять сирих класів палітри", () => {
    for (const variant of variants) {
      const value = buttonClassName({ variant });
      expect(value).toMatch(/disabled:opacity-/);
      expect(value).not.toMatch(RAW_PALETTE);
    }
  });

  it("немає конфліктів: максимум один фон, один колір межі й один колір тексту без префікса", () => {
    for (const variant of variants) {
      for (const size of ["sm", "md", "lg"] as const) {
        const c = classes(buttonClassName({ variant, size, fullWidth: true }));
        const plain = c.filter((x) => !x.includes(":"));
        expect(plain.filter((x) => /^bg-/.test(x)).length).toBeLessThanOrEqual(1);
        expect(plain.filter((x) => /^border-(?!0|2|4|8)/.test(x) && !/^border-(t|b|l|r|x|y)/.test(x)).length).toBeLessThanOrEqual(1);
        expect(plain.filter((x) => /^text-(white|brand|danger|muted|success|warning|foreground)/.test(x)).length).toBeLessThanOrEqual(1);
        expect(new Set(c).size).toBe(c.length);
      }
    }
  });
});

describe("alertClassName", () => {
  it("використовує токени стану: фон -soft і колір тексту", () => {
    expect(classes(alertClassName("danger"))).toEqual(expect.arrayContaining(["bg-danger-soft", "text-danger"]));
    expect(classes(alertClassName("success"))).toEqual(expect.arrayContaining(["bg-success-soft", "text-success"]));
    expect(classes(alertClassName("warning"))).toEqual(expect.arrayContaining(["bg-warning-soft", "text-warning"]));
    expect(classes(alertClassName("info"))).toEqual(expect.arrayContaining(["bg-brand-soft", "text-brand-strong"]));
  });

  it("має спільну форму: rounded-control, px-3, py-2, text-sm; без сирої палітри", () => {
    for (const tone of ["info", "success", "warning", "danger"] as const) {
      const value = alertClassName(tone);
      expect(classes(value)).toEqual(expect.arrayContaining(["rounded-control", "px-3", "py-2", "text-sm"]));
      expect(value).not.toMatch(RAW_PALETTE);
    }
  });
});

describe("badgeClassName", () => {
  const tones: BadgeTone[] = ["neutral", "brand", "success", "warning", "danger"];

  it("повна округлість, компактні відступи, жирність", () => {
    for (const tone of tones) {
      expect(classes(badgeClassName(tone))).toEqual(
        expect.arrayContaining(["inline-flex", "rounded-full", "px-2", "py-0.5", "text-xs", "font-medium"]),
      );
    }
  });

  it("кожен тон має свої токени, жодних сирих класів палітри", () => {
    expect(classes(badgeClassName("neutral"))).toEqual(expect.arrayContaining(["bg-surface-muted", "text-muted-strong"]));
    expect(classes(badgeClassName("brand"))).toEqual(expect.arrayContaining(["bg-brand-soft", "text-brand-strong"]));
    expect(classes(badgeClassName("success"))).toEqual(expect.arrayContaining(["bg-success-soft", "text-success"]));
    expect(classes(badgeClassName("warning"))).toEqual(expect.arrayContaining(["bg-warning-soft", "text-warning"]));
    expect(classes(badgeClassName("danger"))).toEqual(expect.arrayContaining(["bg-danger-soft", "text-danger"]));
    for (const tone of tones) expect(badgeClassName(tone)).not.toMatch(RAW_PALETTE);
  });
});
