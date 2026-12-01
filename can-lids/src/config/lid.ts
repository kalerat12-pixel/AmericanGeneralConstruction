import shape from "./lid-shape.json";

/**
 * Geometry of the lid model in assets/can-lid.stl (STL units = mm).
 * The STL is oriented for printing: top face down at z = 0.
 * If you replace the model, re-run `node scripts/prepare-lid.mjs your.stl`
 * and check these values.
 */
export const LID = {
  /** Total height of the model (mm). */
  heightMm: shape.heightMm,
  /** Centre of the logo print area on the top face, in STL x/y. */
  logoCenterStl: shape.logoCenterStl as [number, number],
  logoSizeMm: { w: 33, h: 12 },
  /** Where the can's axis passes through the lid, in STL x/y (centre of the hook rib arc). */
  canAxisStl: [14.88, 0] as [number, number],
  /** STL z of the underside plane that rests on top of the can seam. */
  seatZ: 2,
  /** Top-face features shallower than this (edge chamfer, thumb recess) are shaded slightly in previews. */
  accentDepthMm: 0.61,
};

export const LID_SHAPE = shape;
