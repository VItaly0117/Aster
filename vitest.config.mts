import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // .claude/worktrees/** holds nested git worktrees for parallel agent sessions
    // (each with its own node_modules and copies of these same *.test.ts files) —
    // exclude them so `npm test` only runs this checkout's own tests. e2e/** — браузерні
    // тести Playwright (npm run test:e2e), не для vitest.
    exclude: ["**/node_modules/**", "**/.next/**", "**/.claude/**", "e2e/**"],
  },
});
