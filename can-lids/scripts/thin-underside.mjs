/**
 * Makes the underside pads (the solid parts under the top plate, inside the
 * curved rim rib) shallower, so the lid can drop down far enough to click onto
 * the can. The rim groove, the rib, the outer wall, the center channel and the
 * top plate are not changed.
 *
 *   node scripts/thin-underside.mjs input.stl output.stl 1.5
 *
 * The last number is how many mm to remove at the thickest point of the pads.
 * Model orientation: as printed — top face on the bed at z = 0, z grows toward the can.
 */
import { readFileSync, writeFileSync } from "node:fs";

const [input, output, amountArg] = process.argv.slice(2);
if (!input || !output) {
  console.error("Usage: node scripts/thin-underside.mjs input.stl output.stl [mm=1.5]");
  process.exit(1);
}
const AMOUNT = Number(amountArg ?? 1.5);
const PLATE = 2.0; // underside of the top plate (z)
const CAN_AXIS = [14.88, 0]; // centre of the rim rib arc (x, y)
const R_INSIDE_RIB = 21.0; // only geometry closer to the can's centre than this is thinned
const BLEND = 0.6; // mm of radius over which the change fades in (avoids a sharp seam)

const buf = readFileSync(input);
const n = buf.readUInt32LE(80);
if (buf.length !== 84 + n * 50) throw new Error("Expected a binary STL");

// Find the deepest pad point to set the scale.
let maxDepth = 0;
for (let i = 0; i < n; i++) {
  for (let k = 0; k < 3; k++) {
    const o = 84 + i * 50 + 12 + k * 12;
    const x = buf.readFloatLE(o), y = buf.readFloatLE(o + 4), z = buf.readFloatLE(o + 8);
    if (Math.hypot(x - CAN_AXIS[0], y - CAN_AXIS[1]) < R_INSIDE_RIB - BLEND && z > maxDepth) maxDepth = z;
  }
}
const thick = maxDepth - PLATE;
if (AMOUNT <= 0 || AMOUNT >= thick - 0.4) throw new Error(`Amount must be between 0 and ${(thick - 0.4).toFixed(2)} mm`);
const scale = (thick - AMOUNT) / thick;

const out = Buffer.from(buf);
out.write(("Lid with thinner underside pads (-" + AMOUNT + " mm)").padEnd(80, " ").slice(0, 80), 0, "ascii");
let moved = 0;
for (let i = 0; i < n; i++) {
  const base = 84 + i * 50;
  const v = [];
  for (let k = 0; k < 3; k++) {
    const o = base + 12 + k * 12;
    let x = buf.readFloatLE(o), y = buf.readFloatLE(o + 4), z = buf.readFloatLE(o + 8);
    const r = Math.hypot(x - CAN_AXIS[0], y - CAN_AXIS[1]);
    if (z > PLATE + 1e-4 && r < R_INSIDE_RIB) {
      const w = Math.min(1, (R_INSIDE_RIB - r) / BLEND); // 0 at the rib, 1 inside
      const s = 1 - w * (1 - scale);
      const nz = PLATE + (z - PLATE) * s;
      if (Math.abs(nz - z) > 1e-6) moved++;
      z = nz;
      out.writeFloatLE(z, o + 8);
    }
    v.push([x, y, z]);
  }
  // recompute the facet normal
  const e1 = v[1].map((c, j) => c - v[0][j]);
  const e2 = v[2].map((c, j) => c - v[0][j]);
  const nx = e1[1] * e2[2] - e1[2] * e2[1], ny = e1[2] * e2[0] - e1[0] * e2[2], nz = e1[0] * e2[1] - e1[1] * e2[0];
  const len = Math.hypot(nx, ny, nz) || 1;
  out.writeFloatLE(nx / len, base); out.writeFloatLE(ny / len, base + 4); out.writeFloatLE(nz / len, base + 8);
}
writeFileSync(output, out);
console.log(`Pads were ${thick.toFixed(2)} mm below the plate at the thickest point; now ${(thick - AMOUNT).toFixed(2)} mm (-${AMOUNT} mm). Moved ${moved} vertices.`);
