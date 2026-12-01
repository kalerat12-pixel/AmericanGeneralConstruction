/**
 * Renders the PLACEHOLDER product images in public/images/ from the lid STL
 * and the made-up sample logos, using headless Chromium + three.js.
 * Replace the output files with real photography whenever you like (keep the
 * file names, or update src/content/images.ts).
 *
 * Run: node scripts/render-images.mjs
 */
import { build } from "esbuild";
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { extname, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

// Playwright is optional (only needed to regenerate images): `npm i -D playwright && npx playwright install chromium`.
const { chromium } = createRequire(import.meta.url)("playwright");

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = await build({
  entryPoints: [join(root, "scripts/render/entry.ts")],
  bundle: true,
  write: false,
  format: "iife",
  target: "es2022",
  logLevel: "warning",
});
const bundle = out.outputFiles[0].text;

const types = { ".svg": "image/svg+xml", ".stl": "model/stl", ".js": "text/javascript" };
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/") {
    res.setHeader("content-type", "text/html");
    return res.end(`<!doctype html><html><body><script src="/bundle.js"></script></body></html>`);
  }
  if (url.pathname === "/bundle.js") {
    res.setHeader("content-type", "text/javascript");
    return res.end(bundle);
  }
  try {
    const data = await readFile(join(root, "public", url.pathname.replace(/\.\./g, "")));
    res.setHeader("content-type", types[extname(url.pathname)] ?? "application/octet-stream");
    res.end(data);
  } catch {
    res.statusCode = 404;
    res.end();
  }
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;

const browser = await chromium.launch({
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage();
page.on("console", (m) => m.type() === "error" && console.error("[page]", m.text()));
await page.goto(`http://localhost:${port}/`);
await page.waitForFunction(() => window.ready === true);

const L = (n) => `/images/logos/${n}.svg`;
const SAND = "#EFEDE7";

const shots = {
  hero: {
    width: 1400, height: 1500, background: SAND,
    cans: [
      { x: -52, z: -70, body: "#E9E7E1", lid: "#F1F1EC", logoColor: "#1D4ED8", logo: L("quillstone"), rotY: 0.2 },
      { x: 58, z: -40, body: "#2F3B2E", lid: "#F4B71E", logoColor: "#17181B", logo: L("harborlight"), rotY: -0.25 },
      { x: 0, z: 40, body: "#14171c", lid: "#17181B", logoColor: "#D02A1E", logo: L("kettlecrest"), rotY: 0.15 },
    ],
    camera: { pos: [0, 330, 250], target: [2, 96, -14], fov: 30 },
  },
  "lid-closeup": {
    width: 1200, height: 1200, background: SAND,
    cans: [{ x: 0, z: 0, body: "#14171c", lid: "#17181B", logoColor: "#D02A1E", logo: L("kettlecrest"), rotY: 0.0 }],
    camera: { pos: [0, 205, 70], target: [0, 122, -4], fov: 30 },
  },
  "gallery-brewery": {
    width: 1200, height: 1200, background: "#E8E4DA",
    cans: [
      { x: -40, z: 0, body: "#25362A", lid: "#17181B", logoColor: "#F4B71E", logo: L("kettlecrest"), rotY: 0.1 },
      { x: 40, z: -10, body: "#25362A", lid: "#17181B", logoColor: "#F4B71E", logo: L("kettlecrest"), rotY: -0.3 },
    ],
    camera: { pos: [0, 300, 210], target: [0, 108, -8], fov: 30 },
  },
  "gallery-gym": {
    width: 1200, height: 1200, background: "#E4E6E9",
    cans: [{ x: 0, z: 0, body: "#1E2125", lid: "#7A7F87", logoColor: "#F1F1EC", logo: L("ironvale"), rotY: 0.1 }],
    camera: { pos: [0, 225, 135], target: [0, 116, -6], fov: 30 },
  },
  "gallery-events": {
    width: 1200, height: 1200, background: "#F1E8E3",
    cans: [
      { x: -66, z: 10, body: "#EDE9E3", lid: "#F1F1EC", logoColor: "#D02A1E", logo: L("velora"), rotY: 0.2 },
      { x: 0, z: -30, body: "#EDE9E3", lid: "#D02A1E", logoColor: "#F1F1EC", logo: L("velora"), rotY: -0.1 },
      { x: 66, z: 10, body: "#EDE9E3", lid: "#F1F1EC", logoColor: "#D02A1E", logo: L("velora"), rotY: -0.25 },
    ],
    camera: { pos: [0, 330, 260], target: [0, 104, -12], fov: 30 },
  },
  "gallery-corporate": {
    width: 1200, height: 1200, background: "#E3E7EE",
    cans: [{ x: 0, z: 0, body: "#B9C0C8", lid: "#1D4ED8", logoColor: "#F1F1EC", logo: L("quillstone"), rotY: 0 }],
    camera: { pos: [0, 225, 135], target: [0, 116, -6], fov: 30 },
  },
  "gallery-tradeshow": {
    width: 1200, height: 1200, background: "#ECE9E2",
    cans: [
      { x: -26, z: 18, looseLid: true, body: "", lid: "#17181B", logoColor: "#F4B71E", logo: L("torchway"), rotY: 0.3 },
      { x: 22, z: -24, looseLid: true, body: "", lid: "#F4B71E", logoColor: "#17181B", logo: L("torchway"), rotY: -0.4 },
      { x: 24, z: 30, looseLid: true, body: "", lid: "#F1F1EC", logoColor: "#17181B", logo: L("torchway"), rotY: 0.1 },
    ],
    camera: { pos: [0, 200, 95], target: [0, 0, 6], fov: 30 },
  },
  "gallery-cider": {
    width: 1200, height: 1200, background: "#EEE7DC",
    cans: [{ x: 0, z: 0, body: "#7A2A1C", lid: "#F1F1EC", logoColor: "#D02A1E", logo: L("harborlight"), rotY: -0.1 }],
    camera: { pos: [0, 225, 135], target: [0, 116, -6], fov: 30 },
  },
  og: {
    width: 1200, height: 630, background: SAND,
    cans: [
      { x: 96, z: -40, body: "#2F3B2E", lid: "#F4B71E", logoColor: "#17181B", logo: L("harborlight"), rotY: -0.25 },
      { x: 150, z: 34, body: "#14171c", lid: "#17181B", logoColor: "#D02A1E", logo: L("kettlecrest"), rotY: 0.15 },
    ],
    camera: { pos: [0, 270, 330], target: [0, 92, 0], fov: 30 },
    overlay: {
      eyebrow: "Lidmark",
      title: "Your logo on\nevery can.",
      subtitle: "Custom 3D-printed lids for 12 & 16 oz cans.\nYour logo engraved. From $3 per lid in bulk.",
    },
  },
};

const only = process.argv.slice(2);
for (const [name, shot] of Object.entries(shots)) {
  if (only.length && !only.includes(name)) continue;
  const t = Date.now();
  const dataUrl = await page.evaluate((s) => window.renderShot(s), shot);
  const ext = dataUrl.startsWith("data:image/png") ? "png" : "webp";
  const file = join(root, "public/images", `${name}.${ext}`);
  await writeFile(file, Buffer.from(dataUrl.split(",")[1], "base64"));
  console.log(`rendered ${name}.${ext} in ${Date.now() - t} ms`);
}
await browser.close();
server.close();
