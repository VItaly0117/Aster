import type { Prisma } from "@prisma/client";

export function buildBlogWhere(query: string, category: string): Prisma.BlogPostWhereInput {
  const where: Prisma.BlogPostWhereInput = { isPublished: true };
  const search = query.trim();
  if (category) where.category = category;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { body: { contains: search, mode: "insensitive" } },
      { category: { contains: search, mode: "insensitive" } },
    ];
  }
  return where;
}

export function normalizeListingPage(value: unknown): number {
  if (typeof value !== "string" && typeof value !== "number") return 1;
  if (typeof value === "string" && value.trim() === "") return 1;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}
