import { describe, expect, it } from "vitest";
import { getUtcOffsetMinutes } from "./timezone";

describe("getUtcOffsetMinutes", () => {
  it("Київ: +2 години взимку, +3 влітку", () => {
    expect(getUtcOffsetMinutes("Europe/Kyiv", new Date("2026-01-15T12:00:00Z"))).toBe(120);
    expect(getUtcOffsetMinutes("Europe/Kyiv", new Date("2026-07-15T12:00:00Z"))).toBe(180);
  });

  it("UTC дає 0", () => {
    expect(getUtcOffsetMinutes("UTC", new Date("2026-07-15T12:00:00Z"))).toBe(0);
  });

  it("від'ємні та неповногодинні зсуви", () => {
    expect(getUtcOffsetMinutes("America/New_York", new Date("2026-01-15T12:00:00Z"))).toBe(-300);
    expect(getUtcOffsetMinutes("Asia/Kolkata", new Date("2026-01-15T12:00:00Z"))).toBe(330);
  });
});
