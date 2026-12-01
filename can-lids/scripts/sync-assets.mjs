/**
 * Copies assets/can-lid.stl into public/models/ so the browser can load it.
 * Runs automatically before `npm run dev` and `npm run build`.
 */
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "assets", "can-lid.stl");
const dest = join(root, "public", "models", "can-lid.stl");
if (!existsSync(src)) {
  console.warn("[sync-assets] assets/can-lid.stl not found — run `node scripts/generate-stl.mjs` for a placeholder.");
  process.exit(0);
}
mkdirSync(dirname(dest), { recursive: true });
copyFileSync(src, dest);
console.log("[sync-assets] copied assets/can-lid.stl -> public/models/can-lid.stl");
