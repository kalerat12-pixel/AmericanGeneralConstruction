// Renders preview images of the cap models into cad/out/*.png (needs Playwright + Chromium).
import { build } from "esbuild"; import { createServer } from "node:http"; import { readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path"; import { fileURLToPath } from "node:url"; import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const here = dirname(fileURLToPath(import.meta.url)); const root = join(here, "..");
const js = (await build({ entryPoints: [join(here, "render-preview.ts")], bundle: true, write: false, format: "iife", logLevel: "warning" })).outputFiles[0].text;
const srv = createServer(async (q, s) => {
  if (q.url === "/") return s.end(`<!doctype html><script>${js}</script>`);
  try { s.end(await readFile(join(here, "out", q.url.replace(/\.\./g, "")))); } catch { s.statusCode = 404; s.end(); }
});
await new Promise(r => srv.listen(0, r));
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); const p = await b.newPage();
p.on("pageerror", e => console.error(e.message));
await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.ready);
const shots = {
  "A_on-can": { model: "A", mode: "on", cam: [90, 230, 150], target: [0, 112, 0] },
  "A_exploded": { model: "A", mode: "explode", cam: [70, 175, 120], target: [0, 122, 0] },
  "A_section": { model: "A", mode: "section", cam: [0, 128, 95], target: [0, 120, 0] },
  "B_on-can-closed": { model: "B", mode: "on", cam: [90, 230, 150], target: [0, 112, 0] },
  "B_on-can-open": { model: "B", mode: "on", open: true, cam: [90, 230, 150], target: [0, 112, 0] },
  "B_exploded": { model: "B", mode: "explode", cam: [70, 180, 120], target: [0, 124, 0] },
  "B_section": { model: "B", mode: "section", cam: [0, 128, 95], target: [0, 120, 0] },
};
for (const [n, s] of Object.entries(shots)) {
  const url = await p.evaluate((x) => window.shot(x), s);
  await writeFile(join(here, "out", `${n}.png`), Buffer.from(url.split(",")[1], "base64"));
  console.log("rendered", n);
}
await b.close(); srv.close();
