/**
 * Keeps prisma/postgres/schema.prisma in sync with prisma/schema.prisma.
 * The SQLite schema is the source of truth; the Postgres copy only changes the
 * datasource provider. prisma.config.ts picks one based on DATABASE_URL.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "prisma/schema.prisma"), "utf8");
const pg = src
  .replace(/provider\s*=\s*"sqlite"/, 'provider = "postgresql"')
  .replace('output   = "../src/generated/prisma"', 'output   = "../../src/generated/prisma"');
if (pg === src) throw new Error("Could not find the sqlite provider line in prisma/schema.prisma");
mkdirSync(join(root, "prisma/postgres"), { recursive: true });
writeFileSync(
  join(root, "prisma/postgres/schema.prisma"),
  "// GENERATED from prisma/schema.prisma by scripts/sync-prisma-schemas.mjs — edit that file instead.\n\n" + pg,
);
console.log("[prisma] synced prisma/postgres/schema.prisma");
