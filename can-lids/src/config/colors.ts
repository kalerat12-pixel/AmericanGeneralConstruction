/**
 * The six PETG filament colors offered for the lid body and the logo.
 * `hex` drives the 2D/3D previews; keep it close to the real filament.
 */
export interface FilamentColor {
  id: string;
  name: string;
  hex: string;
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
export const DEFAULT_LOGO_COLOR = "signal";

export function getColor(id: string): FilamentColor | undefined {
  return FILAMENT_COLORS.find((c) => c.id === id);
}

export function isColorId(id: string): boolean {
  return FILAMENT_COLORS.some((c) => c.id === id);
}
