/**
 * The PETG filament colors offered for the lid. Each lid is printed in ONE
 * color and the customer's logo is engraved into the top.
 *
 * `hex` drives the on-screen previews — keep it close to how the filament
 * actually prints. If a color prints noticeably different from its spool or
 * from the screen, add a `printNote`; it's shown to customers when they pick it.
 */
export interface FilamentColor {
  id: string;
  name: string;
  hex: string;
  /** Optional customer-facing note, e.g. "Prints a little darker than shown." */
  printNote?: string;
}

export const FILAMENT_COLORS: readonly FilamentColor[] = [
  { id: "onyx", name: "Onyx Black", hex: "#17181B" },
  { id: "arctic", name: "Arctic White", hex: "#F1F1EC" },
  { id: "graphite", name: "Graphite Gray", hex: "#7A7F87" },
  { id: "signal", name: "Signal Red", hex: "#D02A1E" },
  { id: "cobalt", name: "Cobalt Blue", hex: "#1D4ED8" },
  { id: "sun", name: "Sunburst Yellow", hex: "#F4B71E" },
] as const;

export const DEFAULT_LID_COLOR = "onyx";

/** Shown under the color picker and on the proof page. */
export const COLOR_VARIATION_NOTE =
  "Printed colors can vary slightly from your screen and between filament batches. Your proof shows the closest match.";

export function getColor(id: string): FilamentColor | undefined {
  return FILAMENT_COLORS.find((c) => c.id === id);
}

export function isColorId(id: string): boolean {
  return FILAMENT_COLORS.some((c) => c.id === id);
}
