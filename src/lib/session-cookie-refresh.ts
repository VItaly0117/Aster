// Auth.js у proxy на кожен запит з валідною JWT-сесією перевипускає cookie (ковзний строк дії).
// Через це вихід «не спрацьовував»: prefetch-запити, відправлені ще до «Вийти», поверталися
// після нього з новим Set-Cookie і відновлювали сесію (знайдено E2E-сценаріями 02 і 07).
// Тому з відповіді proxy прибираємо саме перевипуск токена; видалення cookie (невалідний
// або прострочений токен) залишаємо. Наслідок: сесія живе maxAge від входу, без продовження.

const SESSION_COOKIE_NAME = /^(__Secure-)?authjs\.session-token(\.\d+)?$/;

export function isSessionRefreshCookie(setCookie: string): boolean {
  const separator = setCookie.indexOf("=");
  if (separator === -1 || !SESSION_COOKIE_NAME.test(setCookie.slice(0, separator).trim())) {
    return false;
  }
  const [value, ...attributes] = setCookie.slice(separator + 1).split(";");
  const isDeletion =
    value.trim() === "" ||
    attributes.some((attribute) => /^\s*max-age\s*=\s*0\s*$/i.test(attribute)) ||
    attributes.some((attribute) => /^\s*expires\s*=.*1970/i.test(attribute));
  return !isDeletion;
}

export function withoutSessionRefresh(response: Response): Response {
  const cookies = response.headers.getSetCookie();
  if (!cookies.some(isSessionRefreshCookie)) {
    return response;
  }
  // Копія: заголовки відповіді від Response.redirect() незмінні.
  const copy = new Response(response.body, response);
  copy.headers.delete("set-cookie");
  for (const cookie of cookies) {
    if (!isSessionRefreshCookie(cookie)) {
      copy.headers.append("set-cookie", cookie);
    }
  }
  return copy;
}
