import { SITE_NAME } from "./site-config";
import { describe, expect, it } from "vitest";
import { buildSitemapEntries, courseJsonLd, courseStructuredData, resolveBaseUrl, serializeJsonLd } from "./seo";

describe("resolveBaseUrl", () => {
  it("бере NEXT_PUBLIC_SITE_URL і зрізає шлях та кінцевий слеш", () => {
    expect(resolveBaseUrl({ NEXT_PUBLIC_SITE_URL: "https://prom.example.com/" })).toBe("https://prom.example.com");
    expect(resolveBaseUrl({ NEXT_PUBLIC_SITE_URL: "https://prom.example.com/some/path?x=1" })).toBe(
      "https://prom.example.com",
    );
  });

  it("ігнорує некоректний або не-http(s) NEXT_PUBLIC_SITE_URL і падає на VERCEL_URL", () => {
    expect(resolveBaseUrl({ NEXT_PUBLIC_SITE_URL: "not a url", VERCEL_URL: "prom.vercel.app" })).toBe(
      "https://prom.vercel.app",
    );
    expect(resolveBaseUrl({ NEXT_PUBLIC_SITE_URL: "javascript:alert(1)", VERCEL_URL: "prom.vercel.app" })).toBe(
      "https://prom.vercel.app",
    );
  });

  it("без змінних повертає http://localhost:3000", () => {
    expect(resolveBaseUrl({})).toBe("http://localhost:3000");
    expect(resolveBaseUrl({ NEXT_PUBLIC_SITE_URL: "", VERCEL_URL: "" })).toBe("http://localhost:3000");
  });
});

describe("buildSitemapEntries", () => {
  const base = "https://prom.example.com";

  it("спершу статичні сторінки (головна з пріоритетом 1), потім курси", () => {
    const entries = buildSitemapEntries({ baseUrl: base, staticPaths: ["/", "/catalog"], courseIds: ["c1", "c2"] });
    expect(entries).toEqual([
      { url: "https://prom.example.com/", changeFrequency: "daily", priority: 1 },
      { url: "https://prom.example.com/catalog", changeFrequency: "weekly", priority: 0.7 },
      { url: "https://prom.example.com/courses/c1", changeFrequency: "weekly", priority: 0.8 },
      { url: "https://prom.example.com/courses/c2", changeFrequency: "weekly", priority: 0.8 },
    ]);
  });

  it("зрізає кінцевий слеш baseUrl і кодує id курсу", () => {
    const entries = buildSitemapEntries({ baseUrl: `${base}/`, staticPaths: [], courseIds: ["a b/c"] });
    expect(entries.map((e) => e.url)).toEqual(["https://prom.example.com/courses/a%20b%2Fc"]);
  });

  it("прибирає дублікати", () => {
    const entries = buildSitemapEntries({ baseUrl: base, staticPaths: ["/", "/"], courseIds: ["c1", "c1"] });
    expect(entries.map((e) => e.url)).toEqual(["https://prom.example.com/", "https://prom.example.com/courses/c1"]);
  });

  it("порожні вхідні дані дають порожній список", () => {
    expect(buildSitemapEntries({ baseUrl: base, staticPaths: [], courseIds: [] })).toEqual([]);
  });
});

describe("courseJsonLd", () => {
  const base = "https://prom.example.com";
  const course = { id: "c1", title: "Python", shortDescription: "Основи", price: 1000, discountPrice: null };

  it("описує курс за schema.org", () => {
    expect(courseJsonLd(course, base)).toEqual({
      "@context": "https://schema.org",
      "@type": "Course",
      name: "Python",
      description: "Основи",
      url: "https://prom.example.com/courses/c1",
      provider: { "@type": "Organization", name: SITE_NAME },
      offers: { "@type": "Offer", price: "1000", priceCurrency: "UAH", category: "Paid" },
    });
  });

  it("безкоштовний курс: ціна 0 і категорія Free", () => {
    const ld = courseJsonLd({ ...course, price: 0 }, base) as { offers: { price: string; category: string } };
    expect(ld.offers.price).toBe("0");
    expect(ld.offers.category).toBe("Free");
  });

  it("зі знижкою в offers іде discountPrice", () => {
    const ld = courseJsonLd({ ...course, discountPrice: 700 }, base) as { offers: { price: string } };
    expect(ld.offers.price).toBe("700");
  });

  it("додає викладача, якщо він є", () => {
    const ld = courseJsonLd({ ...course, instructorName: "Олена Коваль" }, base) as {
      instructor?: { "@type": string; name: string };
    };
    expect(ld.instructor).toEqual({ "@type": "Person", name: "Олена Коваль" });
    expect((courseJsonLd(course, base) as { instructor?: unknown }).instructor).toBeUndefined();
  });
});

describe("serializeJsonLd", () => {
  it("екранує < , щоб текст із </script> не ламав сторінку", () => {
    const json = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual({ name: "</script><script>alert(1)</script>" });
  });

  it("екранує також U+2028 і U+2029", () => {
    const json = serializeJsonLd({ t: "a b c" });
    expect(json).not.toContain(" ");
    expect(json).not.toContain(" ");
    expect(JSON.parse(json)).toEqual({ t: "a b c" });
  });
});

describe("courseStructuredData", () => {
  const course = {
    id: "c1",
    title: "Python",
    shortDescription: "Основи",
    price: 1000,
    isDiscounted: false,
    discountPrice: 700,
    isPublished: true,
    instructorName: null,
  };

  it("не віддає розмітку для неопублікованого курсу", () => {
    expect(courseStructuredData({ ...course, isPublished: false }, "https://prom.example")).toBeNull();
  });

  it("бере discountPrice лише для курсу з активною знижкою", () => {
    const price = (input: typeof course) =>
      (JSON.parse(courseStructuredData(input, "https://prom.example") ?? "{}") as { offers: { price: string } }).offers.price;
    expect(price(course)).toBe("1000");
    expect(price({ ...course, isDiscounted: true })).toBe("700");
  });

  it("повертає JSON, безпечний для вставки в <script>", () => {
    const json = courseStructuredData({ ...course, title: "</script><script>alert(1)</script>" }, "https://prom.example");
    expect(json).not.toContain("</script>");
    expect((JSON.parse(json ?? "{}") as { name: string }).name).toBe("</script><script>alert(1)</script>");
  });
});
