/**
 * Adds a snap catch to the flap of "Beer Can Lid" by kr0llx
 * (https://www.thingiverse.com/thing:6170789, CC BY-NC — non-commercial use only).
 *
 * The original flap has no grip on the can, so it can flop open. This adds a
 * catch inside the flap's skirt (front arc only, around the pull tab) with the
 * same profile style as the body's own snap bead, so the flap clicks down over
 * the can's rim when closed. The body and hinge are unchanged.
 *
 *   node add-flap-latch.mjs <Body.stl> <Lid.stl> <out.stl>
 *
 * Model frame (as supplied): disc in the X–Z plane, Y = thickness, y = +5 is the
 * top face, the skirt ends at y = -5, the flap is on the +Z side.
 */
import Module from "manifold-3d";
import { readFileSync, writeFileSync } from "node:fs";

const [bodyPath, flapPath, outPath, catchArg, arcArg] = process.argv.slice(2);
const CATCH_R = Number(catchArg ?? 26.6); // how far in the catch reaches (the body's own bead reaches 26.25)
const ARC = Number(arcArg ?? 40); // ± degrees around the pull tab

const wasm = await Module();
wasm.setup();
const { Manifold, Mesh, CrossSection } = wasm;

function load(p) {
  const buf = readFileSync(p);
  const n = buf.readUInt32LE(80);
  const v = new Float32Array(n * 9), t = new Uint32Array(n * 3);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 9; k++) v[i * 9 + k] = buf.readFloatLE(84 + i * 50 + 12 + k * 4); t.set([i * 3, i * 3 + 1, i * 3 + 2], i * 3); }
  const mesh = new Mesh({ numProp: 3, vertProperties: v, triVerts: t });
  mesh.merge();
  const m = new Manifold(mesh);
  if (m.status() !== "NoError") throw new Error(`${p}: ${m.status()}`);
  return m;
}

const body = load(bodyPath);
const flap = load(flapPath);

// Catch profile in (radius, y): starts at the skirt's inner wall (r = 28) and reaches in to CATCH_R.
// Upper face at 45° (prints without support when the lid is printed top-face-down), lead-in below.
// (listed counter-clockwise — manifold drops clockwise outlines)
const prof = CrossSection.ofPolygons([[
  [28.0, -0.9],
  [CATCH_R, -0.9 - (28.0 - CATCH_R)],
  [CATCH_R, -3.3],
  [27.9, -5.0],
  [28.3, -5.0],
  [28.3, -0.9],
]]);
let ring = Manifold.revolve(prof, 240).rotate([-90, 0, 0]); // axis → Y, height → Y
// keep only the front arc around +Z (the pull tab)
const a = (ARC * Math.PI) / 180;
const wedge = CrossSection.ofPolygons([[[0, 0], [40 * Math.sin(a), 40 * Math.cos(a)], [0, 46], [40 * Math.sin(-a), 40 * Math.cos(-a)]]])
  .extrude(12).translate([0, 0, -6]).rotate([90, 0, 0]); // polygon in X–Z, extruded along Y
// rotate([90,0,0]) maps (x, y, z) → (x, -z, y): our polygon's (x, y) becomes (x, z) ✓
ring = ring.intersect(wedge);
const flap2 = flap.add(ring);
if (flap2.status() !== "NoError") throw new Error(flap2.status());
if (flap2.decompose().length !== flap.decompose().length) throw new Error("catch is not attached to the flap");
if (!flap2.intersect(body).isEmpty()) throw new Error("catch would touch the body");

// Print orientation: top face (y = +5) on the bed, skirt up.
const place = (m) => m.rotate([-90, 0, 0]).translate([0, 0, 5]);
const parts = [place(body), place(flap2)];
const meshes = parts.map((m) => m.getMesh());
const nTri = meshes.reduce((s, m) => s + m.triVerts.length / 3, 0);
const out = Buffer.alloc(84 + nTri * 50);
out.write("Beer Can Lid (kr0llx, CC BY-NC) + flap latch".padEnd(80, " ").slice(0, 80), 0, "ascii");
out.writeUInt32LE(nTri, 80);
let o = 84;
for (const m of meshes) {
  const P = (i) => [m.vertProperties[i * m.numProp], m.vertProperties[i * m.numProp + 1], m.vertProperties[i * m.numProp + 2]];
  for (let i = 0; i < m.triVerts.length / 3; i++) {
    const p = [P(m.triVerts[i * 3]), P(m.triVerts[i * 3 + 1]), P(m.triVerts[i * 3 + 2])];
    const e1 = p[1].map((c, j) => c - p[0][j]), e2 = p[2].map((c, j) => c - p[0][j]);
    const nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const L = Math.hypot(...nn) || 1;
    for (const x of nn) { out.writeFloatLE(x / L, o); o += 4; }
    for (const q of p) for (const x of q) { out.writeFloatLE(x, o); o += 4; }
    out.writeUInt16LE(0, o); o += 2;
  }
}
writeFileSync(outPath, out);
const bb = parts.map((m) => m.boundingBox());
console.log(`Catch added: reaches to r=${CATCH_R} mm, ±${ARC}° around the tab, +${((flap2.volume() - flap.volume()) / 1000).toFixed(3)} cm³.`);
console.log(`Body ok (genus ${body.genus()}), flap ok (genus ${flap2.genus()}). Print size ${(Math.max(...bb.map(b=>b.max[0]))-Math.min(...bb.map(b=>b.min[0]))).toFixed(1)} × ${(Math.max(...bb.map(b=>b.max[1]))-Math.min(...bb.map(b=>b.min[1]))).toFixed(1)} × ${Math.max(...bb.map(b=>b.max[2])).toFixed(1)} mm, min z ${Math.min(...bb.map(b=>b.min[2])).toFixed(2)}.`);
