import { describe, expect, it } from "vitest";
import {
  SUBMISSION_STATUS_LABELS,
  buildSubmissionListHref,
  checkSubmissionTransition,
  parseSubmissionListParams,
  toSubmissionWhereInput,
} from "./assignment-review";

// Перевірка практичних завдань адміністратором (ТЗ, розділ 14: «статус виконання»).

describe("checkSubmissionTransition", () => {
  it("allows marking a submitted answer as reviewed", () => {
    expect(checkSubmissionTransition("SUBMITTED", "REVIEWED")).toEqual({ ok: true, changed: true });
  });

  it("treats a repeated review as a no-op, not an error (double click, two admins)", () => {
    expect(checkSubmissionTransition("REVIEWED", "REVIEWED")).toEqual({ ok: true, changed: false });
  });

  it("does not move a reviewed answer back to submitted", () => {
    expect(checkSubmissionTransition("REVIEWED", "SUBMITTED")).toEqual({
      ok: false,
      message: "Перевірену відповідь не можна повернути в статус «Надіслано».",
    });
  });

  it("reports a missing submission", () => {
    expect(checkSubmissionTransition(null, "REVIEWED")).toEqual({ ok: false, message: "Відповідь не знайдено." });
  });
});

describe("SUBMISSION_STATUS_LABELS", () => {
  it("uses the labels students see on the lesson page", () => {
    expect(SUBMISSION_STATUS_LABELS).toEqual({ SUBMITTED: "Надіслано", REVIEWED: "Перевірено" });
  });
});

describe("parseSubmissionListParams", () => {
  it("returns no filters and page 1 for empty params", () => {
    expect(parseSubmissionListParams({})).toEqual({ filters: {}, page: 1 });
  });

  it("parses course, status and page", () => {
    expect(parseSubmissionListParams({ course: " c1 ", status: "SUBMITTED", page: "3" })).toEqual({
      filters: { courseId: "c1", status: "SUBMITTED" },
      page: 3,
    });
  });

  it("ignores unknown status, empty course and invalid pages", () => {
    for (const page of ["0", "-1", "1.5", "abc"]) {
      expect(parseSubmissionListParams({ course: "  ", status: "DONE", page })).toEqual({ filters: {}, page: 1 });
    }
  });

  it("uses the first value of a repeated param", () => {
    expect(parseSubmissionListParams({ status: ["REVIEWED", "SUBMITTED"] }).filters).toEqual({ status: "REVIEWED" });
  });
});

describe("toSubmissionWhereInput", () => {
  it("filters by status and by the course the lesson belongs to", () => {
    expect(toSubmissionWhereInput({ courseId: "c1", status: "REVIEWED" })).toEqual({
      status: "REVIEWED",
      assignment: { lesson: { module: { courseId: "c1" } } },
    });
  });

  it("matches everything without filters", () => {
    expect(toSubmissionWhereInput({})).toEqual({});
  });
});

describe("buildSubmissionListHref", () => {
  it("keeps filters and omits page 1", () => {
    expect(buildSubmissionListHref({ courseId: "c 1", status: "SUBMITTED" }, 1)).toBe(
      "/admin/assignments?course=c+1&status=SUBMITTED",
    );
    expect(buildSubmissionListHref({}, 2)).toBe("/admin/assignments?page=2");
    expect(buildSubmissionListHref({}, 1)).toBe("/admin/assignments");
  });
});
