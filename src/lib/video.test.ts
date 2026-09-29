import { describe, expect, it } from "vitest";
import { getYouTubeEmbedUrl } from "./video";

// Тести — специфікація для Епіка 7 "Модулі та уроки" (docs/07-task-backlog.md):
// відео в уроці — YouTube-embed. Функція не має пропускати довільні URL в iframe.

const EMBED = "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ";

describe("getYouTubeEmbedUrl", () => {
  it("converts a standard watch URL", () => {
    expect(getYouTubeEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(EMBED);
  });

  it("converts a youtu.be short URL, ignoring extra params", () => {
    expect(getYouTubeEmbedUrl("https://youtu.be/dQw4w9WgXcQ?t=42")).toBe(EMBED);
  });

  it("converts an /embed/ URL without the www prefix", () => {
    expect(getYouTubeEmbedUrl("https://youtube.com/embed/dQw4w9WgXcQ")).toBe(EMBED);
  });

  it("converts a mobile URL with extra query params", () => {
    expect(getYouTubeEmbedUrl("https://m.youtube.com/watch?v=dQw4w9WgXcQ&list=abc")).toBe(EMBED);
  });

  it("converts a shorts URL", () => {
    expect(getYouTubeEmbedUrl("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe(EMBED);
  });

  it("accepts an already-nocookie embed URL", () => {
    expect(getYouTubeEmbedUrl("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ")).toBe(EMBED);
  });

  it("trims surrounding whitespace", () => {
    expect(getYouTubeEmbedUrl("  https://youtu.be/dQw4w9WgXcQ  ")).toBe(EMBED);
  });

  it("returns null for strings that are not URLs", () => {
    expect(getYouTubeEmbedUrl("")).toBeNull();
    expect(getYouTubeEmbedUrl("not a url")).toBeNull();
  });

  it("returns null for non-YouTube hosts, including look-alikes", () => {
    expect(getYouTubeEmbedUrl("https://vimeo.com/123456")).toBeNull();
    expect(getYouTubeEmbedUrl("https://evil.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(getYouTubeEmbedUrl("https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(getYouTubeEmbedUrl("https://notyoutube.com/watch?v=dQw4w9WgXcQ")).toBeNull();
  });

  it("returns null for non-http(s) schemes", () => {
    expect(getYouTubeEmbedUrl("javascript:alert(1)")).toBeNull();
  });

  it("returns null when the video id is missing or malformed", () => {
    expect(getYouTubeEmbedUrl("https://www.youtube.com/watch")).toBeNull();
    expect(getYouTubeEmbedUrl("https://www.youtube.com/watch?v=short")).toBeNull();
    expect(getYouTubeEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXc$")).toBeNull();
  });
});
