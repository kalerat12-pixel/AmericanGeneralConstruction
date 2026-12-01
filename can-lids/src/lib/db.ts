import "server-only";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaPg } from "@prisma/adapter-pg";

/**
 * Prisma client with a driver adapter chosen from DATABASE_URL:
 *  - file:...             -> SQLite via libSQL (local dev)
 *  - libsql:// / https:// -> Turso / libSQL server
 *  - postgres(ql)://      -> Postgres via node-postgres
 */
function createClient(): PrismaClient {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");

  if (url.startsWith("postgres://") || url.startsWith("postgresql://")) {
    return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  }
  return new PrismaClient({
    adapter: new PrismaLibSql({ url, authToken: process.env.DATABASE_AUTH_TOKEN }),
  });
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db: PrismaClient = globalForPrisma.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
