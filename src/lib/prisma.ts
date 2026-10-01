import { PrismaClient } from "@prisma/client";

// Стандартний паттерн для Next.js: один інстанс PrismaClient на процес,
// щоб hot-reload у dev-режимі не плодив нові з'єднання з БД.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.PRISMA_QUERY_LOG === "1"
      ? ["query", "warn", "error"]
      : process.env.NODE_ENV === "development"
        ? ["warn", "error"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
