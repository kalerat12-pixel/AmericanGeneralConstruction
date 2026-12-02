/**
 * Full-top can caps for standard 12/16 oz cans (55 mm rim), with a TPU rim
 * gasket and a resealable sip hole that clicks shut.
 *
 *   node cad/can-cap.mjs            → writes STLs to cad/out/
 *
 * Model A — FLIP-TOP: PETG cap + TPU rim gasket + TPU flip stopper (the TPU
 *   flap is its own hinge; its plug clicks into the sip hole and seals).
 * Model B — TWIST-LOCK: PETG cap + TPU rim gasket + PETG twist cover that
 *   snaps onto a centre pin and clicks between OPEN and CLOSED, + a small TPU
 *   sip seal under the cover.
 *
 * All parts are exported already rotated for printing, no supports needed:
 *   cap: top face on the bed · gasket/seal: flat · flap: plugs up · cover: pin up.
 * Units: mm. Use orientation while modelling: can axis = Z, z = 0 at the top of
 * the can's rim (double seam).
 */
import Module from "manifold-3d";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// ── Parameters — adjust these after a test print ───────────────────────────
export const P = {
  canRimD: 55.0, // outside diameter of the can's rim (double seam)
  rimHeight: 3.0, // height of the rim from its top to its lower edge (where the snap bead hooks)
  clearance: 0.25, // radial gap between rim and skirt
  wall: 1.8, // skirt wall thickness
  plate: 2.4, // top plate thickness
  snapCatch: 0.5, // how far the snap bead reaches in under the rim edge (more = tighter click)
  skirtSlits: 8, // flex slits in the skirt (0 = none)
  // Gasket (TPU): sits in a groove in the underside, presses on the top of the rim
  gasketInnerR: 25.7,
  gasketOuterR: 27.5,
  gasketHeight: 1.6,
  grooveDepth: 1.0,
  gasketSqueeze: 0.3, // how much the gasket is compressed once the cap clicks on
  // Sip hole
  sipR: 16.5, // distance of the sip hole centre from the cap centre
  // Model A (flip-top)
  plugHoleD: 9.0, // sip hole diameter
  plugInterference: 0.4, // TPU plug is this much bigger than the hole (seal)
  plugBead: 0.6, // extra bead under the plate that clicks the plug in
  anchorR: 3.0, // anchor hole position (from centre) on the opposite side
  anchorHoleD: 5.0,
  flapT: 1.6,
  flapW: 13,
  // Model B (twist-lock)
  sipSlot: [12, 8], // stadium sip opening (length along the rim × width)
  coverD: 46,
  coverT: 2.0,
  closeAngle: 70, // degrees the cover turns from OPEN to CLOSED
  pinD: 6.0,
  sealT: 1.2, // TPU sip seal thickness (sits 0.8 deep, stands 0.4 proud)
  detentR: 21.5, // radius of the click bumps/dimples
  seg: 160, // circle resolution
};

const out = join(dirname(fileURLToPath(import.meta.url)), "out");

const wasm = await Module();
wasm.setup();
const { Manifold, CrossSection } = wasm;

const R_RIM = P.canRimD / 2;
const R_IN = R_RIM + P.clearance; // skirt inner radius
const R_OUT = R_IN + P.wall;
// Plate underside height: gasket stands (gasketHeight - grooveDepth) proud and is squeezed by gasketSqueeze.
const Z_U = P.gasketHeight - P.grooveDepth - P.gasketSqueeze;
const Z_TOP = Z_U + P.plate;
const Z_BEAD = -P.rimHeight - 0.1; // catch face just below the rim's lower edge
const Z_BOTTOM = Z_BEAD - 1.4;

// Revolve a (r, z) profile around the Z axis.
const revolve = (pts, seg = P.seg) => Manifold.revolve(CrossSection.ofPolygons([pts]), seg);
const cyl = (h, r, z0 = 0, seg = P.seg) => Manifold.cylinder(h, r, r, seg).translate([0, 0, z0]);
const box = (sx, sy, sz, cx, cy, cz) => Manifold.cube([sx, sy, sz], true).translate([cx, cy, cz]);
const stadium = (len, w, h, z0) => {
  const r = w / 2;
  const a = cyl(h, r, z0, 64).translate([-(len / 2 - r), 0, 0]);
  const b = cyl(h, r, z0, 64).translate([len / 2 - r, 0, 0]);
  return Manifold.hull([a, b]);
};

/** The shared cap body: plate + skirt + snap bead + gasket groove + slits + grip ribs. */
function capBody() {
  const ri = R_IN, ro = R_OUT, b = R_RIM - P.snapCatch;
  // profile (r, z) counter-clockwise: plate + skirt with a 45° snap bead at the bottom
  const prof = [
    [0, Z_TOP],
    [0, Z_U],
    [ri, Z_U],
    [ri, Z_BEAD + (ri - b)], // start of the 45° catch face (printable upside down)
    [b, Z_BEAD],
    [b, Z_BEAD - 0.3],
    [ri, Z_BOTTOM + 0.1], // lead-in chamfer
    [ri + 0.2, Z_BOTTOM],
    [ro - 0.5, Z_BOTTOM],
    [ro, Z_BOTTOM + 0.5],
    [ro, Z_TOP - 0.8],
    [ro - 0.8, Z_TOP], // rounded-ish top edge (faces the bed when printing)
  ];
  let body = revolve(prof);
  // gasket groove in the underside
  const groove = revolve([
    [P.gasketInnerR - 0.1, Z_U - 0.01],
    [P.gasketOuterR + 0.1, Z_U - 0.01],
    [P.gasketOuterR + 0.1, Z_U + P.grooveDepth],
    [P.gasketInnerR - 0.1, Z_U + P.grooveDepth],
  ]);
  body = body.subtract(groove);
  // flex slits in the skirt
  for (let i = 0; i < P.skirtSlits; i++) {
    const a = (i / P.skirtSlits) * 360 + 360 / P.skirtSlits / 2;
    const h = Z_U - 0.6 - (Z_BOTTOM - 1);
    const slit = box(4, 1.2, h, (ri + ro) / 2, 0, Z_BOTTOM - 1 + h / 2).rotate([0, 0, a]);
    body = body.subtract(slit);
  }
  // grip ribs on the outside of the skirt
  const ribs = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * 360;
    if (P.skirtSlits && Array.from({ length: P.skirtSlits }, (_, k) => (k / P.skirtSlits) * 360 + 360 / P.skirtSlits / 2).some((s) => Math.abs(((a - s + 540) % 360) - 180) < 4)) continue;
    ribs.push(box(1.2, 0.9, Z_TOP - 1.2 - (Z_BOTTOM + 0.8), ro + 0.25, 0, (Z_TOP - 1.2 + Z_BOTTOM + 0.8) / 2).rotate([0, 0, a]));
  }
  return body.add(Manifold.union(ribs));
}

function gasket() {
  return revolve([
    [P.gasketInnerR, 0],
    [P.gasketOuterR, 0],
    [P.gasketOuterR, P.gasketHeight - 0.3],
    [P.gasketOuterR - 0.3, P.gasketHeight],
    [P.gasketInnerR + 0.3, P.gasketHeight],
    [P.gasketInnerR, P.gasketHeight - 0.3],
  ]);
}

// ── Model A: Flip-Top ──────────────────────────────────────────────────────
function capA() {
  let c = capBody();
  // sip hole with a small lead-in on the top
  c = c.subtract(cyl(P.plate + 2, P.plugHoleD / 2, Z_U - 1).translate([P.sipR, 0, 0]));
  c = c.subtract(Manifold.cylinder(0.6, P.plugHoleD / 2, P.plugHoleD / 2 + 0.6, 64).translate([P.sipR, 0, Z_TOP - 0.6]));
  // anchor hole on the opposite side of centre
  c = c.subtract(cyl(P.plate + 2, P.anchorHoleD / 2, Z_U - 1).translate([-P.anchorR, 0, 0]));
  return c;
}

/** TPU flap, modelled lying flat with its plugs pointing UP (= print orientation). */
function flapA() {
  const len = P.sipR + P.anchorR; // centre-to-centre
  const flap = stadium(len + P.flapW + 7, P.flapW, P.flapT, 0).translate([(len + 7) / 2 - len / 2, 0, 0]);
  // centred so the anchor plug is at x = -len/2 and the sip plug at x = +len/2; tab beyond the sip plug
  const sipX = len / 2, anchorX = -len / 2;
  const plugD = P.plugHoleD + P.plugInterference;
  const plug = cyl(P.plate + 0.1, plugD / 2, P.flapT, 64)
    .add(Manifold.cylinder(0.8, plugD / 2 + P.plugBead, plugD / 2 - 0.2, 64).translate([0, 0, P.flapT + P.plate + 0.1]))
    .add(Manifold.cylinder(0.6, plugD / 2, plugD / 2 + P.plugBead, 64).translate([0, 0, P.flapT + P.plate - 0.5]))
    .translate([sipX, 0, 0]);
  const aD = P.anchorHoleD + 0.3;
  const anchor = cyl(P.plate + 0.1, aD / 2, P.flapT, 48)
    .add(Manifold.cylinder(0.6, aD / 2, aD / 2 + 0.9, 48).translate([0, 0, P.flapT + P.plate - 0.3]))
    .add(Manifold.cylinder(1.0, aD / 2 + 0.9, aD / 2 - 0.4, 48).translate([0, 0, P.flapT + P.plate + 0.3]))
    .translate([anchorX, 0, 0]);
  // hollow the sip plug slightly so it squeezes in more easily
  const hollow = cyl(P.plate + 2, plugD / 2 - 1.4, P.flapT + 0.6, 48).translate([sipX, 0, 0]);
  // grip ridges on the pull tab (top side when installed = bed side when printing → recessed grooves)
  let f = flap.add(plug).add(anchor).subtract(hollow);
  for (let i = 0; i < 3; i++) f = f.subtract(box(0.8, P.flapW - 4, 0.5, sipX + P.flapW / 2 + 1.5 + i * 1.8, 0, 0.2));
  return f;
}

// ── Model B: Twist-Lock ────────────────────────────────────────────────────
function capB() {
  let c = capBody();
  const [sl, sw] = P.sipSlot;
  // sip opening (stadium, along the tangent direction) at angle 0
  const sip = stadium(sl, sw, P.plate + 2, Z_U - 1).rotate([0, 0, 90]).translate([P.sipR, 0, 0]);
  c = c.subtract(sip);
  // pocket for the TPU sip seal (0.8 deep, 1.8 mm wider all round)
  c = c.subtract(stadium(sl + 3.6, sw + 3.6, 1.0, Z_TOP - 0.8).rotate([0, 0, 90]).translate([P.sipR, 0, 0]));
  // centre hole for the cover's snap pin
  c = c.subtract(cyl(P.plate + 2, P.pinD / 2 + 0.2, Z_U - 1));
  // detent dimples (OPEN at 0°, CLOSED at closeAngle) — the cover's bump clicks into them
  for (const a of [0, P.closeAngle]) {
    c = c.subtract(Manifold.sphere(1.1, 32).translate([P.detentR, 0, Z_TOP + 0.45]).rotate([0, 0, a + 180]));
  }
  return c;
}

function sealB() {
  const [sl, sw] = P.sipSlot;
  return stadium(sl + 3.4, sw + 3.4, P.sealT, 0).subtract(stadium(sl, sw, P.sealT + 2, -1)).rotate([0, 0, 90]);
}

/** Twist cover, modelled in use orientation (pin pointing DOWN, underside at z = 0). */
function coverB() {
  const [sl, sw] = P.sipSlot;
  const R = P.coverD / 2;
  let c = revolve([
    [0, 0],
    [R - 0.6, 0],
    [R, 0.6],
    [R, P.coverT - 0.5],
    [R - 0.5, P.coverT],
    [0, P.coverT],
  ]);
  // grip lobe so it's easy to turn
  c = c.add(Manifold.hull([cyl(P.coverT, 4, 0, 48).translate([R + 1.5, 0, 0]), cyl(P.coverT, 4, 0, 48).translate([R - 4, 0, 0])]).rotate([0, 0, 180]));
  // drink opening, aligned with the sip hole in the OPEN position
  c = c.subtract(stadium(sl, sw, P.coverT + 2, -1).rotate([0, 0, 90]).translate([P.sipR, 0, 0]));
  // split snap pin through the cap's centre hole, with a barb
  const pinLen = 0.3 + P.plate + 0.2; // seal gap + plate + slack
  let pin = cyl(pinLen, P.pinD / 2, -pinLen, 64)
    .add(Manifold.cylinder(0.6, P.pinD / 2, P.pinD / 2 + 0.6, 64).translate([0, 0, -pinLen - 0.6]))
    .add(Manifold.cylinder(1.0, P.pinD / 2 + 0.6, P.pinD / 2 - 0.5, 64).translate([0, 0, -pinLen - 1.6]));
  pin = pin.subtract(box(1.4, P.pinD + 3, pinLen + 2.4, 0, 0, -pinLen / 2 - 1.3)); // split
  pin = pin.subtract(cyl(pinLen + 3, 1.2, -pinLen - 2.5, 32));
  c = c.add(pin);
  // detent bump on the underside, opposite the opening
  c = c.add(Manifold.sphere(0.9, 32).translate([P.detentR, 0, 0.25]).rotate([0, 0, 180]).intersect(box(60, 60, 2, 0, 0, -0.5)));
  // arrow notch on the top edge pointing at the opening
  c = c.subtract(Manifold.cylinder(1, 0.01, 2.2, 3).rotate([0, 0, 0]).translate([R - 3, 0, P.coverT - 0.6]));
  return c;
}

// ── Output ─────────────────────────────────────────────────────────────────
function toStl(m, name) {
  const mesh = m.getMesh();
  const { vertProperties: v, triVerts: t, numProp: np } = mesh;
  const n = t.length / 3;
  const buf = Buffer.alloc(84 + n * 50);
  buf.write(name.slice(0, 79), 0, "ascii");
  buf.writeUInt32LE(n, 80);
  let o = 84;
  for (let i = 0; i < n; i++) {
    const p = [0, 1, 2].map((k) => [v[t[i * 3 + k] * np], v[t[i * 3 + k] * np + 1], v[t[i * 3 + k] * np + 2]]);
    const e1 = p[1].map((c, j) => c - p[0][j]), e2 = p[2].map((c, j) => c - p[0][j]);
    const nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const L = Math.hypot(...nn) || 1;
    for (const x of nn) { buf.writeFloatLE(x / L, o); o += 4; }
    for (const q of p) for (const x of q) { buf.writeFloatLE(x, o); o += 4; }
    buf.writeUInt16LE(0, o); o += 2;
  }
  return buf;
}

/** Rest the part on the bed (z = 0) and centre it in x/y. */
function onBed(m) {
  const b = m.boundingBox();
  return m.translate([-(b.min[0] + b.max[0]) / 2, -(b.min[1] + b.max[1]) / 2, -b.min[2]]);
}
const flipOver = (m) => onBed(m.rotate([180, 0, 0]));

const parts = {
  // use-orientation parts (for the assembly preview)
  assembly: {
    "A_cap": capA(),
    "A_gasket": gasket().translate([0, 0, Z_U + P.grooveDepth - P.gasketHeight]),
    "A_flap": flapA().rotate([180, 0, 0]).translate([P.sipR - (P.sipR + P.anchorR) / 2, 0, Z_TOP + P.flapT]),
    "B_cap": capB(),
    "B_gasket": gasket().translate([0, 0, Z_U + P.grooveDepth - P.gasketHeight]),
    "B_seal": sealB().translate([P.sipR, 0, Z_TOP - 0.8]),
    "B_cover": coverB().translate([0, 0, Z_TOP + 0.3]),
  },
  print: {
    "ModelA_FlipTop_1_cap_PETG.stl": flipOver(capA()),
    "ModelA_FlipTop_2_gasket_TPU.stl": onBed(gasket()),
    "ModelA_FlipTop_3_flip-stopper_TPU.stl": onBed(flapA()),
    "ModelB_TwistLock_1_cap_PETG.stl": flipOver(capB()),
    "ModelB_TwistLock_2_gasket_TPU.stl": onBed(gasket()),
    "ModelB_TwistLock_3_twist-cover_PETG.stl": flipOver(coverB()),
    "ModelB_TwistLock_4_sip-seal_TPU.stl": onBed(sealB()),
  },
};

mkdirSync(out, { recursive: true });
for (const [name, m] of Object.entries(parts.print)) {
  if (m.status && m.status() !== "NoError") throw new Error(`${name}: ${m.status()}`);
  const bb = m.boundingBox();
  writeFileSync(join(out, name), toStl(m, name));
  console.log(
    `${name.padEnd(42)} ${(bb.max[0] - bb.min[0]).toFixed(1)} × ${(bb.max[1] - bb.min[1]).toFixed(1)} × ${(bb.max[2] - bb.min[2]).toFixed(1)} mm  vol ${(m.volume() / 1000).toFixed(2)} cm³  genus ${m.genus()}`,
  );
}
// Assembly (use orientation) for previews
const asm = {};
for (const [name, m] of Object.entries(parts.assembly)) asm[name] = toStl(m, name);
mkdirSync(join(out, "preview"), { recursive: true });
for (const [name, b] of Object.entries(asm)) writeFileSync(join(out, "preview", name + ".stl"), b);
console.log(`Plate underside z=${Z_U.toFixed(2)}, top z=${Z_TOP.toFixed(2)}, skirt bottom z=${Z_BOTTOM.toFixed(2)} (z=0 = top of can rim)`);
