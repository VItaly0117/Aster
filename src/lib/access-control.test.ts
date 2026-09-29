import { describe, expect, it } from "vitest";
import { resolveRouteAccess, safeCallbackUrl } from "./access-control";

// Тести — специфікація правил доступу за ролями (Епік 1, docs/07-task-backlog.md):
// guest — неавторизований, STUDENT, ADMIN.

describe("resolveRouteAccess", () => {
  describe("guest", () => {
    it("is redirected from /dashboard to /login with a callbackUrl", () => {
      expect(resolveRouteAccess("/dashboard", "", null)).toEqual({
        type: "redirect",
        location: "/login?callbackUrl=%2Fdashboard",
      });
    });

    it("keeps nested path and query string in the callbackUrl", () => {
      expect(resolveRouteAccess("/admin/users", "?q=ivan", null)).toEqual({
        type: "redirect",
        location: "/login?callbackUrl=%2Fadmin%2Fusers%3Fq%3Divan",
      });
    });

    it("can open public pages and the auth pages", () => {
      for (const path of ["/", "/catalog", "/login", "/register", "/forgot-password", "/reset-password"]) {
        expect(resolveRouteAccess(path, "", null)).toEqual({ type: "allow" });
      }
    });

    it("is redirected from a lesson page to /login with a callbackUrl back to the lesson", () => {
      expect(resolveRouteAccess("/courses/c1/lessons/l1", "", null)).toEqual({
        type: "redirect",
        location: "/login?callbackUrl=%2Fcourses%2Fc1%2Flessons%2Fl1",
      });
    });

    it("is redirected from a module test page to /login with a callbackUrl", () => {
      expect(resolveRouteAccess("/courses/c1/modules/m1/test", "", null)).toEqual({
        type: "redirect",
        location: "/login?callbackUrl=%2Fcourses%2Fc1%2Fmodules%2Fm1%2Ftest",
      });
    });

    it("can still open the public course page", () => {
      expect(resolveRouteAccess("/courses/c1", "", null)).toEqual({ type: "allow" });
      expect(resolveRouteAccess("/courses/c1/lessons", "", null)).toEqual({ type: "allow" });
    });

    it("does not treat paths that merely start with the same letters as protected", () => {
      expect(resolveRouteAccess("/administration-info", "", null)).toEqual({ type: "allow" });
      expect(resolveRouteAccess("/dashboards", "", null)).toEqual({ type: "allow" });
    });
  });

  describe("student", () => {
    it("can open the dashboard and nested pages", () => {
      expect(resolveRouteAccess("/dashboard", "", "STUDENT")).toEqual({ type: "allow" });
      expect(resolveRouteAccess("/dashboard/certificates", "", "STUDENT")).toEqual({ type: "allow" });
    });

    it("can open lessons and module tests", () => {
      expect(resolveRouteAccess("/courses/c1/lessons/l1", "", "STUDENT")).toEqual({ type: "allow" });
      expect(resolveRouteAccess("/courses/c1/modules/m1/test", "", "STUDENT")).toEqual({ type: "allow" });
    });

    it("is redirected from /admin to /dashboard with an access-denied flag", () => {
      expect(resolveRouteAccess("/admin", "", "STUDENT")).toEqual({
        type: "redirect",
        location: "/dashboard?denied=1",
      });
      expect(resolveRouteAccess("/admin/courses", "", "STUDENT")).toEqual({
        type: "redirect",
        location: "/dashboard?denied=1",
      });
    });

    it("is sent to the dashboard from login/register pages", () => {
      expect(resolveRouteAccess("/login", "", "STUDENT")).toEqual({
        type: "redirect",
        location: "/dashboard",
      });
      expect(resolveRouteAccess("/register", "", "STUDENT")).toEqual({
        type: "redirect",
        location: "/dashboard",
      });
    });
  });

  describe("admin", () => {
    it("can open the admin area and the dashboard", () => {
      expect(resolveRouteAccess("/admin", "", "ADMIN")).toEqual({ type: "allow" });
      expect(resolveRouteAccess("/admin/users", "", "ADMIN")).toEqual({ type: "allow" });
      expect(resolveRouteAccess("/dashboard", "", "ADMIN")).toEqual({ type: "allow" });
    });
  });
});

describe("safeCallbackUrl", () => {
  it("keeps an in-app path", () => {
    expect(safeCallbackUrl("/admin/users?q=1")).toBe("/admin/users?q=1");
  });

  it("falls back to /dashboard when missing", () => {
    expect(safeCallbackUrl(undefined)).toBe("/dashboard");
    expect(safeCallbackUrl("")).toBe("/dashboard");
  });

  it("rejects absolute and protocol-relative URLs (open redirect)", () => {
    expect(safeCallbackUrl("https://evil.example")).toBe("/dashboard");
    expect(safeCallbackUrl("//evil.example")).toBe("/dashboard");
    expect(safeCallbackUrl("/\\evil.example")).toBe("/dashboard");
  });

  it("uses the first value when the query param is repeated", () => {
    expect(safeCallbackUrl(["/admin", "/dashboard"])).toBe("/admin");
  });
});
