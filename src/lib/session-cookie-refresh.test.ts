import { describe, expect, it } from "vitest";
import { isSessionRefreshCookie, withoutSessionRefresh } from "./session-cookie-refresh";

// Знайдено E2E-сценаріями 02/07: proxy (Auth.js) на кожен запит перевипускає JWT-cookie.
// Prefetch-запити, відправлені до «Вийти», повертаються вже після виходу і воскрешають сесію.

const REFRESH = "authjs.session-token=eyJhbGciOi.abc; Path=/; Expires=Sat, 31 Oct 2026 17:41:41 GMT; HttpOnly; SameSite=Lax";
const DELETE = "authjs.session-token=; Path=/; Max-Age=0; HttpOnly; SameSite=lax";

describe("isSessionRefreshCookie", () => {
  it("recognises a reissued session token, including the https name and chunks", () => {
    expect(isSessionRefreshCookie(REFRESH)).toBe(true);
    expect(isSessionRefreshCookie("__Secure-authjs.session-token=eyJ; Path=/; Secure")).toBe(true);
    expect(isSessionRefreshCookie("authjs.session-token.1=eyJ; Path=/")).toBe(true);
  });

  it("keeps deletions of the session cookie (an invalid token must still be cleared)", () => {
    expect(isSessionRefreshCookie(DELETE)).toBe(false);
    expect(isSessionRefreshCookie("authjs.session-token=x; Path=/; max-age=0")).toBe(false);
    expect(isSessionRefreshCookie("authjs.session-token=x; Expires=Thu, 01 Jan 1970 00:00:00 GMT")).toBe(false);
  });

  it("ignores other cookies", () => {
    expect(isSessionRefreshCookie("authjs.csrf-token=abc; Path=/")).toBe(false);
    expect(isSessionRefreshCookie("authjs.callback-url=http%3A%2F%2Fx; Path=/")).toBe(false);
    expect(isSessionRefreshCookie("my-authjs.session-token=eyJ; Path=/")).toBe(false);
  });
});

describe("withoutSessionRefresh", () => {
  it("removes only the reissued session cookie and keeps the rest in order", () => {
    const headers = new Headers();
    headers.append("set-cookie", REFRESH);
    headers.append("set-cookie", "authjs.callback-url=x; Path=/");
    headers.append("set-cookie", DELETE);
    headers.set("x-middleware-next", "1");

    const response = withoutSessionRefresh(new Response(null, { headers }));

    expect(response.headers.getSetCookie()).toEqual(["authjs.callback-url=x; Path=/", DELETE]);
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });

  it("keeps status and location of a redirect", () => {
    const redirect = Response.redirect("http://127.0.0.1/login", 307);
    const headers = new Headers(redirect.headers);
    headers.append("set-cookie", REFRESH);
    const response = withoutSessionRefresh(new Response(null, { status: 307, headers }));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://127.0.0.1/login");
    expect(response.headers.getSetCookie()).toEqual([]);
  });

  it("returns the response untouched when there is nothing to strip", () => {
    const response = new Response(null, { status: 307, headers: { location: "/login" } });
    expect(withoutSessionRefresh(response)).toBe(response);
  });
});
