/**
 * Generates a PLACEHOLDER snap-on lid STL for a standard "202" can end
 * (12 oz / 16 oz cans) at assets/can-lid.stl.
 *
 * Replace assets/can-lid.stl with your production model whenever you like —
 * the site loads whatever file is there. Units: millimetres, Z up.
 *
 * Run: node scripts/generate-stl.mjs
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "assets", "can-lid.stl");

// Cross-section of the lid wall (r, z), counter-clockwise, interior on the left.
const R_IN = 27.6; // clears the ~54.9 mm double seam of a 202 end
const R_OUT = 29.2;
const H = 6.2; // height of the top surface above the skirt's bottom edge
const T = 1.6; // top plate thickness (skirt grips the seam over H - T = 4.6 mm)
const profile = [
  [0, H - T],
  [R_IN - 0.6, H - T],
  [R_IN, H - T - 0.6],
  [R_IN, 1.5],
  [R_IN - 0.8, 0.95], // snap bead — catches under the can's seam
  [R_IN - 0.6, 0.45],
  [R_IN + 0.15, 0],
  [R_OUT - 0.35, 0],
  [R_OUT, 0.35],
  [R_OUT, H - 0.7],
  [R_OUT - 0.12, H - 0.2],
  [R_OUT - 0.5, H + 0.35],
  [R_OUT - 1.0, H + 0.6],
  [R_OUT - 2.1, H + 0.6],
  [R_OUT - 2.7, H + 0.15],
  [R_OUT - 3.0, H],
  [0, H],
];

const SEGMENTS = 180;
const tris = [];

for (let i = 0; i < profile.length; i++) {
  const [r0, z0] = profile[i];
  const [r1, z1] = profile[(i + 1) % profile.length];
  const dr = r1 - r0;
  const dz = z1 - z0;
  if (Math.abs(dr) < 1e-9 && Math.abs(dz) < 1e-9) continue;
  const len = Math.hypot(dr, dz);
  // Outward 2D normal = right of the travel direction.
  const nr = dz / len;
  const nz = -dr / len;
  for (let s = 0; s < SEGMENTS; s++) {
    const a0 = (s / SEGMENTS) * Math.PI * 2;
    const a1 = ((s + 1) / SEGMENTS) * Math.PI * 2;
    const p = (r, z, a) => [r * Math.cos(a), r * Math.sin(a), z];
    const A = p(r0, z0, a0), B = p(r0, z0, a1), C = p(r1, z1, a1), D = p(r1, z1, a0);
    const am = (a0 + a1) / 2;
    const n = [nr * Math.cos(am), nr * Math.sin(am), nz];
    for (const tri of [[A, B, C], [A, C, D]]) {
      const [u, v, w] = tri;
      const e1 = [v[0] - u[0], v[1] - u[1], v[2] - u[2]];
      const e2 = [w[0] - u[0], w[1] - u[1], w[2] - u[2]];
      const c = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const area = Math.hypot(...c);
      if (area < 1e-10) continue; // degenerate (on the axis)
      const dot = c[0] * n[0] + c[1] * n[1] + c[2] * n[2];
      tris.push(dot >= 0 ? { n, v: [u, v, w] } : { n, v: [u, w, v] });
    }
  }
}

const buf = Buffer.alloc(84 + tris.length * 50);
buf.write("Placeholder 202 can lid - replace with production model", 0, "ascii");
buf.writeUInt32LE(tris.length, 80);
let o = 84;
for (const t of tris) {
  for (const x of t.n) { buf.writeFloatLE(x, o); o += 4; }
  for (const vert of t.v) for (const x of vert) { buf.writeFloatLE(x, o); o += 4; }
  buf.writeUInt16LE(0, o); o += 2;
}
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, buf);
console.log(`Wrote ${tris.length} triangles to ${out}`);
