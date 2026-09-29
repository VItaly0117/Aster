import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // .claude/worktrees/** holds nested git worktrees for parallel agent sessions
    // (each with its own node_modules and copies of these same *.test.ts files) —
    // exclude them so `npm test` only runs this checkout's own tests.
    exclude: ["**/node_modules/**", "**/.next/**", "**/.claude/**"],
  },
});
