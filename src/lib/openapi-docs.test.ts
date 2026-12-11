import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

// Тести — специфікація OpenAPI-документації (ТЗ, розділ 23: REST API, Postman, Swagger/OpenAPI).
// Головна ідея: документація не може відстати від коду — кожен route.ts у src/app/api
// обов'язково описаний у public/openapi.yaml, і навпаки.

const ROOT = path.resolve(__dirname, "../..");
const API_DIR = path.join(ROOT, "src/app/api");
const HTTP_METHODS = ["get", "post", "put", "patch", "delete"] as const;

type Json = Record<string, unknown>;
const spec = parse(readFileSync(path.join(ROOT, "public/openapi.yaml"), "utf8")) as Json;
const paths = (spec.paths ?? {}) as Record<string, Record<string, Json>>;

function listRouteFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return listRouteFiles(full);
    return entry === "route.ts" ? [full] : [];
  });
}

function toOpenApiPath(file: string): string {
  const relative = path.relative(path.join(ROOT, "src/app"), path.dirname(file));
  return "/" + relative.split(path.sep).join("/").replace(/\[([^\]]+)\]/g, "{$1}");
}

function exportedMethods(file: string): string[] {
  const source = readFileSync(file, "utf8");
  const found = [...source.matchAll(/export\s+(?:async\s+function|function|const)\s+(GET|POST|PUT|PATCH|DELETE)\b/g)];
  return found.map((match) => match[1].toLowerCase());
}

// Маршрут Auth.js ([...nextauth]) описуємо вручну: у нього немає власних експортів методів.
const routeFiles = listRouteFiles(API_DIR).filter((file) => !file.includes("[...nextauth]"));
const publicPaths = new Set(["/api/register", "/api/password-reset/request", "/api/password-reset/confirm", "/api/health", "/api/search-index"]);
const isAuthJsPath = (p: string) => p.startsWith("/api/auth/");

function operations(): { pathName: string; method: string; op: Json }[] {
  return Object.entries(paths).flatMap(([pathName, item]) =>
    HTTP_METHODS.filter((method) => item[method]).map((method) => ({ pathName, method, op: item[method] as Json })),
  );
}

describe("openapi.yaml structure", () => {
  it("is a valid OpenAPI 3 document with title, version and an Error schema", () => {
    expect(String(spec.openapi)).toMatch(/^3\./);
    const info = spec.info as Json;
    expect(typeof info.title).toBe("string");
    expect((info.title as string).length).toBeGreaterThan(0);
    expect(typeof info.version).toBe("string");
    const schemas = ((spec.components as Json | undefined)?.schemas ?? {}) as Json;
    expect(schemas.Error).toBeDefined();
  });

  it("gives every operation a summary, tags and at least one 2xx/3xx response", () => {
    for (const { pathName, method, op } of operations()) {
      const label = `${method.toUpperCase()} ${pathName}`;
      expect(typeof op.summary, `${label} summary`).toBe("string");
      expect(Array.isArray(op.tags) && (op.tags as unknown[]).length > 0, `${label} tags`).toBe(true);
      const codes = Object.keys((op.responses ?? {}) as Json);
      expect(codes.some((code) => /^[23]/.test(code)), `${label} success response`).toBe(true);
    }
  });

  it("declares every {path parameter} of a path", () => {
    for (const { pathName, method, op } of operations()) {
      const declared = new Set(
        ((op.parameters ?? []) as Json[]).filter((p) => p.in === "path" && p.required === true).map((p) => p.name),
      );
      for (const match of pathName.matchAll(/\{([^}]+)\}/g)) {
        expect(declared.has(match[1]), `${method.toUpperCase()} ${pathName} declares {${match[1]}}`).toBe(true);
      }
    }
  });

  it("resolves every internal $ref", () => {
    const refs: string[] = [];
    const walk = (node: unknown) => {
      if (Array.isArray(node)) node.forEach(walk);
      else if (node && typeof node === "object") {
        for (const [key, value] of Object.entries(node)) {
          if (key === "$ref" && typeof value === "string") refs.push(value);
          else walk(value);
        }
      }
    };
    walk(spec);
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) {
      expect(ref.startsWith("#/"), ref).toBe(true);
      const target = ref
        .slice(2)
        .split("/")
        .reduce<unknown>((node, key) => (node as Json | undefined)?.[key], spec);
      expect(target, `unresolved ${ref}`).toBeDefined();
    }
  });

  it("documents 401 and a security requirement for every operation that needs a signed-in user", () => {
    for (const { pathName, method, op } of operations()) {
      if (publicPaths.has(pathName) || isAuthJsPath(pathName)) continue;
      const label = `${method.toUpperCase()} ${pathName}`;
      expect(Object.keys(op.responses as Json), `${label} 401`).toContain("401");
      expect(Array.isArray(op.security) && (op.security as unknown[]).length > 0, `${label} security`).toBe(true);
    }
  });
});

describe("openapi.yaml matches the code in src/app/api", () => {
  it("finds the route files it is supposed to document", () => {
    expect(routeFiles.length).toBeGreaterThanOrEqual(7);
  });

  it("documents every exported HTTP method of every route.ts", () => {
    for (const file of routeFiles) {
      const pathName = toOpenApiPath(file);
      const methods = exportedMethods(file);
      expect(methods.length, `${file} exports a method`).toBeGreaterThan(0);
      for (const method of methods) {
        expect(paths[pathName]?.[method], `${method.toUpperCase()} ${pathName} is missing from openapi.yaml`).toBeDefined();
      }
    }
  });

  it("does not document API routes that no longer exist", () => {
    const real = new Map(routeFiles.map((file) => [toOpenApiPath(file), exportedMethods(file)]));
    for (const { pathName, method } of operations()) {
      if (isAuthJsPath(pathName)) continue;
      expect(real.has(pathName), `${pathName} has no route.ts`).toBe(true);
      expect(real.get(pathName), `${method.toUpperCase()} ${pathName} is not exported by its route.ts`).toContain(method);
    }
  });

  it("documents the Auth.js endpoints used to sign in", () => {
    expect(paths["/api/auth/csrf"]?.get).toBeDefined();
    expect(paths["/api/auth/session"]?.get).toBeDefined();
    expect(paths["/api/auth/callback/credentials"]?.post).toBeDefined();
  });
});

describe("Swagger UI page", () => {
  it("ships a static page that renders /openapi.yaml", () => {
    const html = readFileSync(path.join(ROOT, "public/api-docs.html"), "utf8");
    expect(html).toContain("swagger-ui");
    expect(html).toContain("/openapi.yaml");
  });
});
