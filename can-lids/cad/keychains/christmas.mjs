/**
 * Five Christmas keychains, print-ready (flat on the bed, no supports).
 *   node cad/keychains/christmas.mjs <out-dir>
 *
 * Each keychain = a 3.0 mm base + 1.2 mm raised details on top. One colour looks
 * good from the relief alone; for two colours, add a filament change at 3.0 mm.
 * Keyring hole: 5 mm, with a 2.5 mm-thick loop around it.
 */
import Module from "manifold-3d";
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = process.argv[2] ?? "out";
const BASE = 3.0, RAISE = 1.2, HOLE_R = 2.5, LOOP_R = 5.0, SEG = 64;

const wasm = await Module();
wasm.setup();
const { CrossSection } = wasm;

// ---------- 2D helpers ----------
const rad = (d) => (d * Math.PI) / 180;
const circ = (r, x = 0, y = 0) => CrossSection.circle(r, SEG).translate([x, y]);
const poly = (pts) => {
  let a = 0;
  for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; a += x1 * y2 - x2 * y1; }
  return CrossSection.ofPolygons([a < 0 ? [...pts].reverse() : pts]);
};
const rect = (w, h, x = 0, y = 0, deg = 0) => CrossSection.square([w, h], true).rotate(deg).translate([x, y]);
const line = (x1, y1, x2, y2, w) => CrossSection.hull([circ(w / 2, x1, y1), circ(w / 2, x2, y2)]);
const path = (pts, w) => union(pts.slice(1).map((p, i) => line(...pts[i], ...p, w)));
const union = (list) => list.reduce((a, b) => a.add(b));
const round = (cs, r) => cs.offset(-r, "Round").offset(r, "Round"); // soften outer corners
const star = (R, r, x = 0, y = 0, n = 5, rot = 90) =>
  poly(Array.from({ length: n * 2 }, (_, i) => { const a = rad(rot + (i * 180) / n), q = i % 2 ? r : R; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }));
const arcPts = (cx, cy, r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = rad(a0 + ((a1 - a0) * i) / n); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
// keyring loop centred at (x, y), bridged to the body at (bx, by)
const loop = (x, y, bx, by) => CrossSection.hull([circ(LOOP_R, x, y), circ(LOOP_R * 0.8, bx, by)]);
const hole = (x, y) => circ(HOLE_R, x, y);

// ---------- designs: return { base, detail, hole } ----------
function snowflake() {
  const arms = [], ridges = [];
  for (let k = 0; k < 6; k++) {
    const a = rad(90 + k * 60), dx = Math.cos(a), dy = Math.sin(a);
    const at = (t) => [t * dx, t * dy];
    arms.push(line(0, 0, ...at(22), 4.2), circ(3.0, ...at(22)));
    ridges.push(line(...at(4), ...at(21.5), 1.4));
    for (const [t, len] of [[9, 7], [15, 5.5]]) for (const s of [-1, 1]) {
      const b = rad(90 + k * 60 + s * 55), end = [at(t)[0] + len * Math.cos(b), at(t)[1] + len * Math.sin(b)];
      arms.push(line(...at(t), ...end, 3.4));
      ridges.push(line(...at(t + 0.8), end[0] - 0.4 * Math.cos(b), end[1] - 0.4 * Math.sin(b), 1.2));
    }
  }
  const base = union([...arms, circ(7), loop(0, 30.5, 0, 25)]);
  const detail = union([...ridges, star(5.2, 2.6, 0, 0, 6, 90).subtract(circ(1.4))]);
  return { base, detail, hole: hole(0, 30.5) };
}

function tree() {
  const tier = (w, y0, h) => poly([[-w / 2, y0], [w / 2, y0], [0, y0 + h]]);
  const body = round(union([tier(46, -8, 20), tier(36, 3, 18), tier(26, 13, 16), rect(8, 8, 0, -11)]), 1.2);
  const base = union([body, star(8, 3.6, 0, 30), loop(0, 39.5, 0, 34)]);
  const garland = [
    path([[-15, -2], [-5, 1.8], [5, 4.2], [14, 6.6]], 1.4),
    path([[-12, 9.5], [-3, 12.4], [6, 14.6], [11, 16.2]], 1.4),
    path([[-7, 20], [1, 22.4], [5, 23.6]], 1.4),
  ];
  const balls = [[-7, -3], [9, -5.5], [10.5, 6.5], [-9, 8.5], [2, 16.5], [-5, 18.5], [0, 25]].map(([x, y]) => circ(1.7, x, y));
  const detail = union([...garland, ...balls, star(5.6, 2.5, 0, 30), rect(4, 4, 0, -11)]).intersect(body.offset(-1.0, "Round").add(star(5.6, 2.5, 0, 30)));
  return { base, detail, hole: hole(0, 39.5) };
}

function gingerbread() {
  const body = union([
    circ(9.5, 0, 17),
    round(rect(18, 22, 0, -1), 6),
    line(-6, 6, -17, 1, 8.5), line(6, 6, 17, 1, 8.5),
    line(-4.5, -8, -9.5, -22, 9), line(4.5, -8, 9.5, -22, 9),
  ]);
  const base = union([body, loop(0, 30.5, 0, 25)]);
  const zig = (x0, y0, x1, y1) => { // icing zigzag across a limb
    const n = 4, pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, s = i % 2 ? 1.2 : -1.2; const nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny); pts.push([x0 + (x1 - x0) * t + (s * nx) / L, y0 + (y1 - y0) * t + (s * ny) / L]); }
    return path(pts, 1.1);
  };
  const smile = path(arcPts(0, 16.2, 4.2, 205, 335, 10), 1.2);
  const detail = union([
    circ(1.5, -3.4, 19), circ(1.5, 3.4, 19), smile,
    circ(1.7, 0, 5), circ(1.7, 0, -0.5), circ(1.7, 0, -6),
    zig(-15.5, 4.8, -16.5, -0.8), zig(15.5, 4.8, 16.5, -0.8),
    zig(-11.5, -18.5, -5.5, -20.5), zig(11.5, -18.5, 5.5, -20.5),
  ]);
  return { base, detail, hole: hole(0, 30.5) };
}

function candyCane() {
  const W = 8.5;
  const pts = [[0, -26], [0, 8], ...arcPts(9, 8, 9, 180, 0, 28).slice(1), [18, 2]];
  const cane = path(pts, W);
  const base = union([cane, loop(9, 25.5, 9, 18)]);
  // stripes: tilted bars along the path, kept inside the cane
  const stripes = [];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0);
    for (let s = Math.ceil(acc / 5.5) * 5.5 - acc; s < L; s += 5.5) {
      const t = s / L, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
      stripes.push(rect(2.2, 14, x, y, ang - 35));
    }
    acc += L;
  }
  const detail = union(stripes).intersect(cane.offset(-0.9, "Round"));
  return { base, detail, hole: hole(9, 25.5) };
}

function snowman() {
  const body = union([circ(12, 0, -14), circ(9.5, 0, 3), circ(7.5, 0, 17)]);
  const hat = union([rect(19, 2.6, 0, 23.4), round(rect(11, 10, 0, 29), 1)]);
  const base = union([body, hat, loop(0, 38.5, 0, 33)]);
  const detail = union([
    rect(11.2, 2.2, 0, 26.2),                                // hat band
    circ(1.3, -2.8, 18.6), circ(1.3, 2.8, 18.6),             // eyes
    poly([[-0.2, 17.2], [-0.2, 15.0], [6.8, 15.6]]),          // carrot nose
    round(rect(17, 3.2, 0, 10.8, -4), 0.8), line(4, 10, 6.5, 2.5, 3.2), // scarf
    circ(1.5, 0, 4), circ(1.5, 0, -1.5), circ(1.5, 0, -9), circ(1.5, 0, -15),
  ]).intersect(base.offset(-0.6, "Round"));
  return { base, detail, hole: hole(0, 38.5) };
}

// ---------- build & export ----------
function toSTL(m, name) {
  const mesh = m.getMesh(), n = mesh.triVerts.length / 3, out = Buffer.alloc(84 + n * 50);
  out.write(name.padEnd(80, " ").slice(0, 80), 0, "ascii"); out.writeUInt32LE(n, 80);
  const P = (i) => [0, 1, 2].map((k) => mesh.vertProperties[i * mesh.numProp + k]);
  let o = 84;
  for (let i = 0; i < n; i++) {
    const p = [0, 1, 2].map((k) => P(mesh.triVerts[i * 3 + k]));
    const e1 = p[1].map((c, j) => c - p[0][j]), e2 = p[2].map((c, j) => c - p[0][j]);
    const nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], L = Math.hypot(...nn) || 1;
    for (const x of nn) { out.writeFloatLE(x / L, o); o += 4; }
    for (const q of p) for (const x of q) { out.writeFloatLE(x, o); o += 4; }
    o += 2;
  }
  return out;
}

mkdirSync(OUT, { recursive: true });
const designs = { "1_Snowflake": snowflake, "2_Christmas_Tree": tree, "3_Gingerbread_Man": gingerbread, "4_Candy_Cane": candyCane, "5_Snowman": snowman };
for (const [name, fn] of Object.entries(designs)) {
  const { base, detail, hole: h } = fn();
  const b = base.subtract(h), d = detail.subtract(h.offset(1.2, "Round"));
  const m = b.extrude(BASE).add(d.extrude(RAISE).translate([0, 0, BASE - 0.01]));
  if (m.status() !== "NoError") throw new Error(`${name}: ${m.status()}`);
  const bb = m.boundingBox(), parts = m.decompose().length;
  if (parts !== 1) throw new Error(`${name}: ${parts} separate pieces`);
  writeFileSync(`${OUT}/Xmas_Keychain_${name}.stl`, toSTL(m, `Christmas keychain ${name}`));
  console.log(`${name.padEnd(18)} ${(bb.max[0] - bb.min[0]).toFixed(1)} × ${(bb.max[1] - bb.min[1]).toFixed(1)} × ${bb.max[2].toFixed(1)} mm, ${(m.volume() / 1000).toFixed(2)} cm³`);
}
