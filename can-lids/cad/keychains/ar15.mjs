/**
 * AR-15 (5.56) carbine keychain — right-side relief, decorative only.
 *   node cad/keychains/ar15.mjs <out.stl>
 *
 * Parts are drawn at real size (mm, bore axis at y = 0, muzzle to the right) and
 * scaled down to ~95 mm overall. Flat back on the bed; each part stands at its own
 * height above a 2.0 mm base, with 0.35 mm seams between parts so the edges read
 * like separate pieces even in all-black filament.
 */
import Module from "manifold-3d";
import { writeFileSync } from "node:fs";

const OUT = process.argv[2] ?? "AR15_keychain.stl";
const S = 0.106;            // real → keychain scale (~1:9.4)
const BASE = 2.0, SEAM = 0.175, SEG = 48;

const wasm = await Module();
wasm.setup();
const { CrossSection, Manifold } = wasm;

// ---------- 2D helpers (real mm) ----------
const rad = (d) => (d * Math.PI) / 180;
const circ = (r, x = 0, y = 0) => CrossSection.circle(r, SEG).translate([x, y]);
const poly = (pts) => {
  let a = 0;
  for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; a += x1 * y2 - x2 * y1; }
  return CrossSection.ofPolygons([a < 0 ? [...pts].reverse() : pts]);
};
const box = (x0, y0, x1, y1) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
const rbox = (x0, y0, x1, y1, r) => box(x0 + r, y0 + r, x1 - r, y1 - r).offset(r, "Round");
const line = (x1, y1, x2, y2, w) => CrossSection.hull([circ(w / 2, x1, y1), circ(w / 2, x2, y2)]);
const path = (pts, w) => union(pts.slice(1).map((p, i) => line(...pts[i], ...p, w)));
const union = (list) => list.reduce((a, b) => a.add(b));
const curve = (x0, y0, x1, y1, n = 16) => // forward-curving line (magazine)
  Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [x0 + (x1 - x0) * Math.pow(t, 1.5), y0 + (y1 - y0) * t]; });

// ---------- parts: { shape, h, cut?: [...] (0.4 deep), bumps?: [[shape, extraH]] } ----------
const P = [];
const part = (shape, h, cut = [], bumps = []) => { P.push({ shape, h, cut, bumps }); return shape; };

// Buttstock (6-position carbine style) + rubber butt pad + lock lever
part(poly([[12, 30], [95, 30], [165, 22], [178, 16], [178, -24], [165, -27], [12, -101]]), 1.2,
  [line(34, 12, 150, 12, 9), line(34, -2, 120, -2, 7), line(22, -74, 44, -74, 13)],        // side channels + sling slot
  [[rbox(150, -14, 172, 14, 4), 0.2]]);                                                     // collar boss
part(poly([[0, 22], [6, 30], [14, 30], [14, -102], [8, -103], [0, -98]]), 1.0,
  Array.from({ length: 9 }, (_, i) => box(-1, 20 - i * 13, 15, 16 - i * 13)));              // butt-pad ribs
part(line(126, -46, 160, -34, 9), 0.6);                                                     // adjustment lever

// Receiver extension (buffer tube) + castle nut / end plate
part(box(176, -15, 240, 15), 1.0, [box(196, -16, 200, 16)]);
part(box(238, -20, 252, 20), 1.3, [box(242, -21, 245, -12), box(242, 12, 245, 21)]);

// Lower receiver
part(poly([[250, -2], [472, -2], [472, -12], [478, -22], [478, -62], [470, -69], [400, -69], [394, -61], [394, -50], [342, -50], [300, -50], [282, -44], [262, -42], [254, -34], [250, -20]]), 1.0,
  [rbox(410, -60, 468, -14, 3)],                                                            // magwell side panel
  [[circ(6, 264, -14), 0.3], [circ(6, 466, -10), 0.3],                                      // takedown + pivot pins
   [circ(4.5, 330, -32), 0.25], [circ(4.5, 352, -32), 0.25],                                // hammer + trigger pins
   [circ(5, 316, -22), 0.3],                                                                // selector detent end
   [circ(8, 402, -38), 0.45], [line(392, -27, 392, -50, 4), 0.2], [line(392, -27, 412, -27, 4), 0.2]]); // mag release + fence
// Trigger guard + trigger
part(path([[342, -50], [345, -73], [392, -73], [394, -62]], 10), 0.6);
part(path([[356, -50], [354, -58], [357, -65], [363, -68]], 8), 0.4);

// Pistol grip with finger bump and texture grooves
part(poly([[292, -44], [342, -44], [338, -66], [330, -76], [333, -86], [325, -98], [306, -150], [298, -158], [270, -156], [263, -149], [274, -100], [286, -58]]), 1.2,
  Array.from({ length: 6 }, (_, i) => line(287 - i * 4.2, -74 - i * 13, 314 - i * 4.2, -74 - i * 13, 4)));

// 30-round magazine (curved) + floorplate + stiffening ribs
const magRear = curve(404, -66, 430, -212), magFront = curve(474, -66, 502, -206);
part(poly([...magRear, ...magFront.reverse()]), 0.8, [],
  [[path(curve(423, -86, 441, -196, 10), 6), 0.3], [path(curve(456, -86, 476, -194, 10), 6), 0.3]]);
part(poly([[424, -208], [508, -201], [510, -215], [426, -222]]), 1.0);

// Upper receiver, rail, charging handle, forward assist, brass deflector, ejection port, rear sight
part(poly([[254, -2], [478, -2], [478, 24], [262, 24], [254, 18]]), 1.2,
  [rbox(332, 0, 404, 15, 2)],                                                               // ejection port
  [[box(340, 3, 396, 9), -0.15], [line(332, -0.5, 404, -0.5, 3), 0.15]]);                   // bolt face + dust-cover hinge
part(box(258, 24, 476, 36), 1.0, Array.from({ length: 15 }, (_, i) => box(266 + i * 14, 27, 273 + i * 14, 37)));
part(poly([[236, 20], [256, 20], [256, 32], [244, 35], [234, 32]]), 0.8);
part(poly([[282, 2], [318, 2], [318, 20], [296, 23], [282, 17]]), 1.8, [], [[circ(8, 289, 11), 0.3]]);
part(poly([[318, 4], [330, 4], [330, 20], [318, 25]]), 1.6);
part(poly([[262, 36], [294, 36], [292, 44], [284, 62], [272, 62], [266, 44]]), 0.8, [circ(4.5, 278, 52)]);

// Delta ring, handguard (two rows of vents), handguard cap
part(rbox(478, -27, 494, 27, 3), 1.6, [box(483, -28, 486, 28)]);
part(rbox(494, -23, 642, 23, 5), 1.4,
  [line(497, 0, 639, 0, 3.5), ...Array.from({ length: 6 }, (_, i) => [line(510 + i * 22, 11, 521 + i * 22, 11, 7), line(510 + i * 22, -11, 521 + i * 22, -11, 7)]).flat()]);
part(rbox(640, -20, 654, 20, 3), 1.5);

// Barrel, front sight base (gas block), sight post, bayonet lug, sling swivel
part(box(652, -8, 700, 8), 0.6);
part(box(700, -7, 804, 7), 0.6);
part(box(654, -15, 694, 15), 1.2, [], [[circ(3.5, 660, 8), 0.25], [circ(3.5, 660, -8), 0.25]]);
part(poly([[658, 15], [692, 15], [688, 34], [686, 60], [670, 60], [668, 34]]), 1.0, [rbox(673, 46, 683, 64, 2)]);
part(box(675, 46, 681, 66), 0.9);
part(box(684, -26, 702, -15), 0.8);
part(union([circ(10, 664, -27), box(660, -20, 668, -14)]), 0.6, [circ(5, 664, -27)]);

// A2 "birdcage" flash hider
part(rbox(802, -11, 850, 11, 3), 0.9, [line(814, 4.5, 840, 4.5, 5), line(814, -2.5, 840, -2.5, 5)], [[box(802, -11.5, 808, 11.5), 0.15]]);

// ---------- build ----------
const sc = (cs) => cs.scale([S, S]);
// keyring loop off the top of the butt (where a sling would clip on)
const LOOP = [-2.6, 6.8], HOLE_R = 2.35;
const loop = CrossSection.hull([circ(4.4, ...LOOP), circ(2.2, 1.6, 2.4)]);
const silhouette = union([...P.map((p) => sc(p.shape)), loop]).subtract(circ(HOLE_R, ...LOOP));

let m = silhouette.extrude(BASE);
for (const p of P) {
  const top = sc(p.shape).offset(-SEAM, "Round");
  if (top.isEmpty()) continue;
  let solid = top.extrude(p.h);
  for (const c of p.cut) solid = solid.subtract(sc(c).extrude(1).translate([0, 0, p.h - 0.4]));
  for (const [b, dh] of p.bumps) {
    const bb = sc(b).intersect(top);
    if (dh > 0) solid = solid.add(bb.extrude(p.h + dh));
    else solid = solid.subtract(bb.extrude(1).translate([0, 0, p.h + dh]));
  }
  m = m.add(solid.translate([0, 0, BASE - 0.01]));
}
if (m.status() !== "NoError") throw new Error(m.status());
const parts = m.decompose().length;
if (parts !== 1) { for (const q of m.decompose()) console.error(JSON.stringify(q.boundingBox()), q.volume().toFixed(3)); throw new Error(`${parts} separate pieces`); }

const mesh = m.getMesh(), n = mesh.triVerts.length / 3, out = Buffer.alloc(84 + n * 50);
out.write("AR-15 carbine keychain".padEnd(80, " "), 0, "ascii"); out.writeUInt32LE(n, 80);
const V = (i) => [0, 1, 2].map((k) => mesh.vertProperties[i * mesh.numProp + k]);
let o = 84;
for (let i = 0; i < n; i++) {
  const p = [0, 1, 2].map((k) => V(mesh.triVerts[i * 3 + k]));
  const e1 = p[1].map((c, j) => c - p[0][j]), e2 = p[2].map((c, j) => c - p[0][j]);
  const nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], L = Math.hypot(...nn) || 1;
  for (const x of nn) { out.writeFloatLE(x / L, o); o += 4; }
  for (const q of p) for (const x of q) { out.writeFloatLE(x, o); o += 4; }
  o += 2;
}
writeFileSync(OUT, out);
const bb = m.boundingBox();
console.log(`${(bb.max[0] - bb.min[0]).toFixed(1)} × ${(bb.max[1] - bb.min[1]).toFixed(1)} × ${bb.max[2].toFixed(1)} mm, ${(m.volume() / 1000).toFixed(2)} cm³, ${n} triangles`);
