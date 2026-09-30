import { describe, expect, it } from "vitest";
import { buildContentSecurityPolicy, buildSecurityHeaders } from "./security-headers";

function directives(csp: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const part of csp.split(";")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [name, ...values] = trimmed.split(/\s+/);
    map.set(name, values.join(" "));
  }
  return map;
}

function headerValue(headers: { key: string; value: string }[], key: string): string | undefined {
  return headers.find((h) => h.key === key)?.value;
}

describe("buildContentSecurityPolicy", () => {
  it("забороняє все за замовчуванням і вбудовування сайту в чужі фрейми", () => {
    const d = directives(buildContentSecurityPolicy({ isProduction: true }));
    expect(d.get("default-src")).toBe("'self'");
    expect(d.get("frame-ancestors")).toBe("'none'");
    expect(d.get("object-src")).toBe("'none'");
    expect(d.get("base-uri")).toBe("'self'");
    expect(d.get("form-action")).toBe("'self'");
  });

  it("дозволяє вбудовані відео YouTube (уроки) і більше жодних фреймів", () => {
    const d = directives(buildContentSecurityPolicy({ isProduction: true }));
    expect(d.get("frame-src")).toBe("https://www.youtube.com https://www.youtube-nocookie.com");
  });

  it("дозволяє зображення з https і data:, шрифти й запити лише свої", () => {
    const d = directives(buildContentSecurityPolicy({ isProduction: true }));
    expect(d.get("img-src")).toBe("'self' data: https:");
    expect(d.get("font-src")).toBe("'self' data:");
    expect(d.get("connect-src")).toBe("'self'");
    expect(d.get("style-src")).toBe("'self' 'unsafe-inline'");
  });

  it("script-src: 'unsafe-eval' лише в розробці", () => {
    const prod = directives(buildContentSecurityPolicy({ isProduction: true })).get("script-src");
    const dev = directives(buildContentSecurityPolicy({ isProduction: false })).get("script-src");
    expect(prod).toBe("'self' 'unsafe-inline'");
    expect(dev).toBe("'self' 'unsafe-inline' 'unsafe-eval'");
  });

  it("upgrade-insecure-requests лише в продакшні", () => {
    const prod = directives(buildContentSecurityPolicy({ isProduction: true }));
    const dev = directives(buildContentSecurityPolicy({ isProduction: false }));
    expect(prod.has("upgrade-insecure-requests")).toBe(true);
    expect(dev.has("upgrade-insecure-requests")).toBe(false);
  });

  it("повертає один рядок без переносів і без кінцевої крапки з комою", () => {
    const csp = buildContentSecurityPolicy({ isProduction: true });
    expect(csp).not.toMatch(/\n/);
    expect(csp.endsWith(";")).toBe(false);
  });
});

describe("buildSecurityHeaders", () => {
  it("завжди віддає базові заголовки", () => {
    for (const isProduction of [true, false]) {
      const headers = buildSecurityHeaders({ isProduction });
      expect(headerValue(headers, "X-Content-Type-Options")).toBe("nosniff");
      expect(headerValue(headers, "X-Frame-Options")).toBe("DENY");
      expect(headerValue(headers, "Referrer-Policy")).toBe("strict-origin-when-cross-origin");
      const permissions = headerValue(headers, "Permissions-Policy") ?? "";
      expect(permissions).toContain("camera=()");
      expect(permissions).toContain("microphone=()");
      expect(permissions).toContain("geolocation=()");
      expect(headerValue(headers, "Content-Security-Policy")).toBe(buildContentSecurityPolicy({ isProduction }));
    }
  });

  it("HSTS лише в продакшні", () => {
    expect(headerValue(buildSecurityHeaders({ isProduction: true }), "Strict-Transport-Security")).toBe(
      "max-age=63072000; includeSubDomains",
    );
    expect(headerValue(buildSecurityHeaders({ isProduction: false }), "Strict-Transport-Security")).toBeUndefined();
  });

  it("не містить дублікатів заголовків", () => {
    const keys = buildSecurityHeaders({ isProduction: true }).map((h) => h.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("forceHttps", () => {
  it("за замовчуванням збігається з isProduction", () => {
    const d = directives(buildContentSecurityPolicy({ isProduction: true }));
    expect(d.has("upgrade-insecure-requests")).toBe(true);
  });

  it("isProduction без forceHttps: немає upgrade-insecure-requests і HSTS (продакшн-збірка, відкрита по http)", () => {
    const options = { isProduction: true, forceHttps: false };
    expect(directives(buildContentSecurityPolicy(options)).has("upgrade-insecure-requests")).toBe(false);
    expect(headerValue(buildSecurityHeaders(options), "Strict-Transport-Security")).toBeUndefined();
    // решта продакшн-політики лишається суворою
    expect(directives(buildContentSecurityPolicy(options)).get("script-src")).toBe("'self' 'unsafe-inline'");
  });

  it("forceHttps: true вмикає HTTPS-директиви незалежно від isProduction", () => {
    const options = { isProduction: false, forceHttps: true };
    expect(directives(buildContentSecurityPolicy(options)).has("upgrade-insecure-requests")).toBe(true);
    expect(headerValue(buildSecurityHeaders(options), "Strict-Transport-Security")).toBe(
      "max-age=63072000; includeSubDomains",
    );
  });
});

