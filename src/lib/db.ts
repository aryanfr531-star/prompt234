// Singleton Prisma client so Next.js hot-reload doesn't open extra SQLite connections.

import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

// On Vercel serverless, copy the bundled seeded SQLite file to /tmp once per instance
// so Prisma can open and query it without hitting a read-only filesystem error.
function resolveVercelDatabaseUrl(): string | undefined {
  if (!process.env.VERCEL) return undefined;
  const bundledDb = path.join(process.cwd(), "prisma", "dev.db");
  const tmpDb = "/tmp/dev.db";
  if (fs.existsSync(bundledDb) && !fs.existsSync(tmpDb)) {
    fs.copyFileSync(bundledDb, tmpDb);
  }
  return fs.existsSync(tmpDb) ? `file:${tmpDb}` : undefined;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const vercelDbUrl = resolveVercelDatabaseUrl();

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(vercelDbUrl ? { datasources: { db: { url: vercelDbUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
