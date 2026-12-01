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
  /** Second color for color-shift (multi-color) filaments; previews blend hex → secondHex. */
  secondHex?: string;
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
  // Color-shift filaments: the color changes as the spool prints, so each lid is unique.
  {
    id: "ember",
    name: "Ember (Red + Black)",
    hex: "#C8231B",
    secondHex: "#18181B",
    printNote: "Color-shift filament: it shifts between red and black as it prints, so every lid comes out a little different.",
  },
  {
    id: "nebula",
    name: "Nebula (Blue + Purple)",
    hex: "#2148D0",
    secondHex: "#7A2CC0",
    printNote: "Color-shift filament: it shifts between blue and purple as it prints, so every lid comes out a little different.",
  },
  {
    id: "aurora",
    name: "Aurora (Gold + Green)",
    hex: "#D9A21B",
    secondHex: "#1F7A4D",
    printNote: "Color-shift filament: it shifts between gold and green as it prints, so every lid comes out a little different.",
  },
] as const;

export const DEFAULT_LID_COLOR = "onyx";

/** Shown under the color picker and on the proof page. */
export const COLOR_VARIATION_NOTE =
  "Printed colors can vary slightly from your screen and between filament batches. Your proof shows the closest match.";

/** CSS background for a swatch (solid, or a diagonal blend for color-shift filaments). */
export function swatchBackground(c: FilamentColor): string {
  return c.secondHex ? `linear-gradient(135deg, ${c.hex} 15%, ${c.secondHex} 85%)` : c.hex;
}

/** Paint for the previews: { hex, hex2 } (hex2 only for color-shift filaments). */
export function paintFor(id: string): { hex: string; hex2?: string } {
  const c = getColor(id) ?? FILAMENT_COLORS[0];
  return { hex: c.hex, hex2: c.secondHex };
}

export function getColor(id: string): FilamentColor | undefined {
  return FILAMENT_COLORS.find((c) => c.id === id);
}

export function isColorId(id: string): boolean {
  return FILAMENT_COLORS.some((c) => c.id === id);
}
