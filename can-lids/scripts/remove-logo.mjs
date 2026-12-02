/**
 * Fills the inlaid logo on the lid's top face so it's flat — a clean, watertight
 * print file (unlike assets/can-lid.stl, which is only for the website preview).
 *
 *   node scripts/remove-logo.mjs input.stl output.stl
 *
 * Assumes the print orientation: top face on the bed at z = 0, logo pockets 0.6 mm deep.
 */
import Module from "manifold-3d";
import { readFileSync, writeFileSync } from "node:fs";

const [input, output] = process.argv.slice(2);
const LOGO_DEPTH = 0.6;

const wasm = await Module();
wasm.setup();
const { Manifold, Mesh } = wasm;

// Read binary STL into a triangle soup, then let manifold weld it.
const buf = readFileSync(input);
const n = buf.readUInt32LE(80);
const vert = new Float32Array(n * 9);
const tri = new Uint32Array(n * 3);
for (let i = 0; i < n; i++) {
  for (let k = 0; k < 9; k++) vert[i * 9 + k] = buf.readFloatLE(84 + i * 50 + 12 + k * 4);
  tri[i * 3] = i * 3; tri[i * 3 + 1] = i * 3 + 1; tri[i * 3 + 2] = i * 3 + 2;
}
const mesh = new Mesh({ numProp: 3, vertProperties: vert, triVerts: tri });
mesh.merge();
const lid = new Manifold(mesh);
if (lid.status() !== "NoError") throw new Error("Input is not a closed solid: " + lid.status());

// Find the logo area: horizontal faces at the pocket floor (z = 0.6).
let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
for (let i = 0; i < n; i++) {
  const z = [2, 5, 8].map((k) => vert[i * 9 + k]);
  if (!z.every((v) => Math.abs(v - LOGO_DEPTH) < 0.02)) continue;
  for (const k of [0, 3, 6]) {
    x0 = Math.min(x0, vert[i * 9 + k]); x1 = Math.max(x1, vert[i * 9 + k]);
    y0 = Math.min(y0, vert[i * 9 + k + 1]); y1 = Math.max(y1, vert[i * 9 + k + 1]);
  }
}
if (!Number.isFinite(x0)) {
  console.log("No logo found — copying unchanged.");
  writeFileSync(output, buf);
  process.exit(0);
}
const m = 0.3;
// Fill = the lid's outline just below the pockets, shrunk past the edge chamfer, limited to the logo box.
const outline = lid.slice(LOGO_DEPTH + 0.1).offset(-0.8, "Round");
const box = wasm.CrossSection.square([x1 - x0 + 2 * m, y1 - y0 + 2 * m]).translate([x0 - m, y0 - m]);
const fill = outline.intersect(box).extrude(LOGO_DEPTH + 0.1);
const result = lid.add(fill);
if (result.status() !== "NoError") throw new Error(result.status());

const r = result.getMesh();
const tn = r.triVerts.length / 3;
const out = Buffer.alloc(84 + tn * 50);
out.write("Lid - logo removed (flat top)".padEnd(80, " ").slice(0, 80), 0, "ascii");
out.writeUInt32LE(tn, 80);
let o = 84;
const P = (i) => [r.vertProperties[i * r.numProp], r.vertProperties[i * r.numProp + 1], r.vertProperties[i * r.numProp + 2]];
for (let i = 0; i < tn; i++) {
  const p = [P(r.triVerts[i * 3]), P(r.triVerts[i * 3 + 1]), P(r.triVerts[i * 3 + 2])];
  const e1 = p[1].map((c, j) => c - p[0][j]), e2 = p[2].map((c, j) => c - p[0][j]);
  const nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
  const L = Math.hypot(...nn) || 1;
  for (const x of nn) { out.writeFloatLE(x / L, o); o += 4; }
  for (const q of p) for (const x of q) { out.writeFloatLE(x, o); o += 4; }
  out.writeUInt16LE(0, o); o += 2;
}
writeFileSync(output, out);
console.log(`Logo filled (${(x1 - x0).toFixed(1)} × ${(y1 - y0).toFixed(1)} mm area). ${n} → ${tn} triangles, volume ${(lid.volume() / 1000).toFixed(3)} → ${(result.volume() / 1000).toFixed(3)} cm³, genus ${result.genus()}.`);
