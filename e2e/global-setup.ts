import { execFileSync } from "node:child_process";
import "dotenv/config";
import { assertE2eDatabaseUrl } from "../src/lib/e2e-database-guard";

// Перед прогоном: перевіряємо, що це окрема тестова БД, застосовуємо міграції й seed
// (seed ідемпотентний — upsert'и, тож повторні прогони безпечні).
export default function globalSetup() {
  const databaseName = assertE2eDatabaseUrl(process.env.DATABASE_URL);
  console.log(`[e2e] database: ${databaseName} — migrate deploy + seed`);
  const options = { stdio: "inherit" as const, env: process.env };
  execFileSync("./node_modules/.bin/prisma", ["migrate", "deploy"], options);
  execFileSync("npm", ["run", "db:seed"], options);
}
