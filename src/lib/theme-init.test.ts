import { describe, expect, it } from "vitest";
import { THEME_INIT_SCRIPT } from "./theme-init";

function run(saved: string | null, systemDark: boolean, storageThrows = false): boolean {
  const classes = new Set<string>();
  const env = {
    localStorage: {
      getItem: () => {
        if (storageThrows) throw new Error("blocked");
        return saved;
      },
    },
    matchMedia: () => ({ matches: systemDark }),
    document: { documentElement: { classList: { toggle: (name: string, on: boolean) => (on ? classes.add(name) : classes.delete(name)) } } },
  };
  new Function("localStorage", "matchMedia", "document", THEME_INIT_SCRIPT)(env.localStorage, env.matchMedia, env.document);
  return classes.has("dark");
}

describe("THEME_INIT_SCRIPT", () => {
  it("uses the saved choice over the system theme", () => {
    expect(run("dark", false)).toBe(true);
    expect(run("light", true)).toBe(false);
  });

  it("falls back to the system theme when nothing is saved", () => {
    expect(run(null, true)).toBe(true);
    expect(run(null, false)).toBe(false);
  });

  it("does not throw when storage is blocked", () => {
    expect(() => run(null, true, true)).not.toThrow();
  });
});
