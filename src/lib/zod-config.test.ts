import { describe, expect, it } from "vitest";
import { z } from "zod";
import "./zod-config";

describe("zod-config", () => {
  it("вмикає jitless, щоб zod не пробував eval під суворою CSP", () => {
    expect(z.config().jitless).toBe(true);
  });

  it("розбір схем працює й без JIT", () => {
    const schema = z.object({ email: z.string().email(), age: z.number().int().min(18) });
    expect(schema.safeParse({ email: "a@b.co", age: 20 }).success).toBe(true);
    expect(schema.safeParse({ email: "x", age: 3 }).success).toBe(false);
  });
});
