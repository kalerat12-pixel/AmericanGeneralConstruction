import "dotenv/config";
import { defineConfig } from "prisma/config";

// SQLite locally; Postgres when DATABASE_URL is a postgres:// URL (e.g. on Vercel).
const url = process.env.DATABASE_URL ?? "file:./dev.db";
const isPostgres = /^postgres(ql)?:\/\//.test(url);

export default defineConfig({
  schema: isPostgres ? "prisma/postgres/schema.prisma" : "prisma/schema.prisma",
  migrations: { path: isPostgres ? "prisma/postgres/migrations" : "prisma/migrations" },
  datasource: { url: process.env.DIRECT_DATABASE_URL || url },
});
