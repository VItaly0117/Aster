// Запобіжник для браузерних E2E-тестів (e2e/global-setup.ts): вони запускають міграції й seed,
// створюють курси, блокують користувачів. Щоб випадково не зіпсувати робочу БД, працюємо лише
// з базою, у назві якої є "e2e" або "test".

const SAFE_NAME = /e2e|test/i;

export function e2eDatabaseName(databaseUrl: string | undefined): string | null {
  if (!databaseUrl) {
    return null;
  }
  try {
    const name = decodeURIComponent(new URL(databaseUrl).pathname.replace(/^\//, ""));
    return name === "" ? null : name;
  } catch {
    return null;
  }
}

/** Returns the database name or throws when the URL does not point to a dedicated test DB. */
export function assertE2eDatabaseUrl(databaseUrl: string | undefined): string {
  if (!databaseUrl) {
    throw new Error("E2E: DATABASE_URL is not set. Point it to a separate test database, e.g. .../prometheus_e2e");
  }
  const name = e2eDatabaseName(databaseUrl);
  if (!name || !SAFE_NAME.test(name)) {
    throw new Error(
      `E2E: refusing to use database "${name ?? "?"}" because the tests overwrite data. ` +
        'The database name must contain "e2e" or "test" (e.g. prometheus_e2e).',
    );
  }
  return name;
}
