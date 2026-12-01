/**
 * Browser-side logo processing. Turns any uploaded logo (PNG/JPG/SVG) into a
 * single-color "engraving mask" sized to the 33 × 12 mm logo area — the shape
 * that gets engraved into the top of the lid.
 */
import { LID_SHAPE } from "@/config/lid";

export type LogoMode = "shape" | "dark" | "light";

export interface LogoSettings {
  /** shape = every opaque pixel; dark/light = only dark or light pixels. */
  mode: LogoMode;
  /** Luminance cut-off (0–255) for dark/light modes. */
  threshold: number;
  /** Percentage of the print area the logo may fill (50–100). */
  scale: number;
}

export const LOGO_AREA_MM = { w: 33, h: 12 };
export const DEFAULT_LOGO_SETTINGS: LogoSettings = { mode: "shape", threshold: 140, scale: 100 };

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read that image."));
    img.src = src;
  });
}

function sourceCanvas(img: HTMLImageElement, maxSide = 1400): HTMLCanvasElement {
  let w = img.naturalWidth || 1200;
  let h = img.naturalHeight || 400;
  const k = Math.min(1, maxSide / Math.max(w, h));
  // Upscale tiny SVG intrinsic sizes so edges stay crisp.
  const up = Math.max(1, Math.min(8, 900 / Math.max(w, h)));
  const f = k < 1 ? k : up;
  w = Math.max(1, Math.round(w * f));
  h = Math.max(1, Math.round(h * f));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  c.getContext("2d")!.drawImage(img, 0, 0, w, h);
  return c;
}

const luminance = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** Pick sensible defaults: transparent logos → shape; dark-on-light → dark; light-on-dark → light. */
export function suggestSettings(img: HTMLImageElement): LogoSettings {
  const c = sourceCanvas(img, 256);
  const { data, width, height } = c.getContext("2d")!.getImageData(0, 0, c.width, c.height);
  let transparent = 0;
  let opaque = 0;
  let darkPx = 0;
  let lightPx = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) {
      transparent++;
      continue;
    }
    opaque++;
    const l = luminance(data[i], data[i + 1], data[i + 2]);
    if (l < 120) darkPx++;
    else if (l > 200) lightPx++;
  }
  if (transparent / (width * height) > 0.02) {
    // Transparent logo. If it mixes dark and light parts (e.g. white details
    // inside a dark badge), engrave only the dark parts; otherwise the shape.
    const mixed = opaque > 0 && darkPx / opaque > 0.05 && lightPx / opaque > 0.05;
    return { ...DEFAULT_LOGO_SETTINGS, mode: mixed ? "dark" : "shape" };
  }
  // Look at the border to guess the background.
  let sum = 0;
  let n = 0;
  for (let x = 0; x < width; x++) {
    for (const y of [0, height - 1]) {
      const i = (y * width + x) * 4;
      sum += luminance(data[i], data[i + 1], data[i + 2]);
      n++;
    }
  }
  const bg = sum / n;
  return { ...DEFAULT_LOGO_SETTINGS, mode: bg < 110 ? "light" : "dark", threshold: 140 };
}

export interface LogoMask {
  /** White-on-transparent mask at `pxPerMm` resolution, 33 × 12 mm. */
  canvas: HTMLCanvasElement;
  /** True when nothing would be engraved with the current settings. */
  empty: boolean;
}

export function buildLogoMask(img: HTMLImageElement, settings: LogoSettings, pxPerMm = 20): LogoMask {
  const src = sourceCanvas(img);
  const ctx = src.getContext("2d", { willReadFrequently: true })!;
  const image = ctx.getImageData(0, 0, src.width, src.height);
  const d = image.data;
  const t = settings.threshold;
  const soft = 28; // anti-aliasing band around the threshold

  let minX = src.width, minY = src.height, maxX = -1, maxY = -1;
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const i = (y * src.width + x) * 4;
      const a = d[i + 3] / 255;
      let ink = a;
      if (settings.mode !== "shape") {
        const l = luminance(d[i], d[i + 1], d[i + 2]);
        const dark = Math.min(1, Math.max(0, (t + soft / 2 - l) / soft));
        ink = a * (settings.mode === "dark" ? dark : 1 - dark);
      }
      const v = Math.round(ink * 255);
      d[i] = 255;
      d[i + 1] = 255;
      d[i + 2] = 255;
      d[i + 3] = v;
      if (v > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  ctx.putImageData(image, 0, 0);

  const out = document.createElement("canvas");
  out.width = Math.round(LOGO_AREA_MM.w * pxPerMm);
  out.height = Math.round(LOGO_AREA_MM.h * pxPerMm);
  if (maxX < 0) return { canvas: out, empty: true };

  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const s = Math.max(0.5, Math.min(1, settings.scale / 100));
  const fit = Math.min((out.width * s) / bw, (out.height * s) / bh);
  const dw = bw * fit;
  const dh = bh * fit;
  const octx = out.getContext("2d")!;
  octx.imageSmoothingQuality = "high";
  octx.drawImage(src, minX, minY, bw, bh, (out.width - dw) / 2, (out.height - dh) / 2, dw, dh);
  return { canvas: out, empty: false };
}

/** Recolor a white mask. */
export function tintMask(mask: HTMLCanvasElement, hex: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = mask.width;
  c.height = mask.height;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(mask, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

/** A lid's paint: one color, or two for color-shift filaments (hex → hex2). */
export interface LidPaint {
  hex: string;
  hex2?: string;
}

/** Average of the paint's colors (used to decide light vs dark shading). */
export function paintBaseHex(paint: LidPaint): string {
  return paint.hex2 ? mixHex(paint.hex, paint.hex2, 0.5) : paint.hex;
}

export function mixHex(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = [16, 8, 0].map((sh) => Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t));
  return `#${ch.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

export function isDarkPaint(paint: LidPaint | string): boolean {
  return luminanceOfHex(typeof paint === "string" ? paint : paintBaseHex(paint)) < 0.12;
}

/**
 * Renders a logo mask as an engraving: a translucent overlay (slightly
 * darker recess — or lighter on very dark lids — with a shadowed top edge and
 * a faint highlight on the bottom edge). Because it's an overlay it works on
 * any lid color, including two-tone color-shift filaments.
 */
export function engraveLogo(mask: HTMLCanvasElement, paint: LidPaint | string): HTMLCanvasElement {
  const w = mask.width;
  const h = mask.height;
  const d = Math.max(1, Math.round(h / 60)); // edge thickness (~0.2 mm)
  const dark = isDarkPaint(paint);
  const floor = dark ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.26)";
  const shadow = dark ? "rgba(0,0,0,0.75)" : "rgba(0,0,0,0.5)";
  const highlight = dark ? "rgba(255,255,255,0.32)" : "rgba(255,255,255,0.55)";

  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const ctx = out.getContext("2d")!;
  ctx.drawImage(tintMask(mask, floor), 0, 0);

  const band = (color: string, dy: number) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const b = c.getContext("2d")!;
    b.drawImage(tintMask(mask, color), 0, 0);
    b.globalCompositeOperation = "destination-out";
    b.drawImage(mask, 0, dy); // remove the part covered by the shifted mask → edge band
    ctx.drawImage(c, 0, 0);
  };
  band(shadow, d * 2); // shadow along top edges of the recess
  band(highlight, -d); // light catching the bottom edges
  return out;
}

function luminanceOfHex(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}

// --- Color helpers ---------------------------------------------------------

export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
    Math.round(amount >= 0 ? v + (255 - v) * amount : v * (1 + amount)),
  );
  return `#${ch.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Draws the lid seen from above (keyring tab pointing away/up) using the real
 * outline traced from the STL: the flat face, the slightly shaded edge chamfer
 * and thumb recess, and the engraved logo (pass the result of engraveLogo) in
 * the 33 × 12 mm logo area. Two-tone paints are drawn as a diagonal blend.
 */
export function drawLidTop(
  ctx: CanvasRenderingContext2D,
  size: number,
  paint: LidPaint,
  logo: HTMLCanvasElement | null,
  opts: { guides?: boolean; background?: string } = {},
) {
  const [vx, vy, vw, vh] = LID_SHAPE.viewBox;
  const scale = (size * 0.84) / Math.max(vw, vh);
  const ox = (size - vw * scale) / 2 - vx * scale;
  const oy = (size - vh * scale) / 2 - vy * scale;

  ctx.save();
  ctx.clearRect(0, 0, size, size);
  if (opts.background) {
    ctx.fillStyle = opts.background;
    ctx.fillRect(0, 0, size, size);
  }
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  const outline = new Path2D(LID_SHAPE.outline);
  const face = new Path2D(LID_SHAPE.face);
  const L = LID_SHAPE.logo;
  const dark = isDarkPaint(paint);

  // Base color: solid, or a diagonal blend for color-shift filaments.
  const base = (light: number) => {
    if (!paint.hex2) return shade(paint.hex, light);
    const g = ctx.createLinearGradient(vx, vy, vx + vw, vy + vh);
    g.addColorStop(0.12, shade(paint.hex, light));
    g.addColorStop(0.5, shade(mixHex(paint.hex, paint.hex2, 0.5), light));
    g.addColorStop(0.88, shade(paint.hex2, light));
    return g;
  };

  // Soft contact shadow under the whole lid
  ctx.save();
  ctx.shadowColor = "rgba(14,15,17,0.25)";
  ctx.shadowBlur = size * 0.04;
  ctx.shadowOffsetY = size * 0.02;
  ctx.fillStyle = base(0);
  ctx.fill(outline, "evenodd");
  ctx.restore();

  // Edge chamfer + thumb recess: same filament, shaded because they sit lower
  ctx.save();
  ctx.clip(outline, "evenodd");
  ctx.fillStyle = base(0);
  ctx.fillRect(vx - 1, vy - 1, vw + 2, vh + 2);
  ctx.fillStyle = dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.14)";
  ctx.fillRect(vx - 1, vy - 1, vw + 2, vh + 2);
  const shadeGrad = ctx.createLinearGradient(vx, vy, vx + vw, vy + vh);
  shadeGrad.addColorStop(0, "rgba(255,255,255,0.16)");
  shadeGrad.addColorStop(1, "rgba(0,0,0,0.16)");
  ctx.fillStyle = shadeGrad;
  ctx.fillRect(vx, vy, vw, vh);
  ctx.restore();

  // Flat top face (holes reveal the recess beneath), with a gentle sheen
  const sheen = ctx.createLinearGradient(vx, vy, vx + vw * 0.6, vy + vh);
  sheen.addColorStop(0, "rgba(255,255,255,0.08)");
  sheen.addColorStop(1, "rgba(0,0,0,0.06)");
  const paintFace = () => {
    ctx.fillStyle = base(0);
    ctx.fillRect(vx - 1, vy - 1, vw + 2, vh + 2);
    ctx.fillStyle = sheen;
    ctx.fillRect(vx - 1, vy - 1, vw + 2, vh + 2);
  };
  ctx.save();
  ctx.clip(face, "evenodd");
  paintFace();
  ctx.restore();
  if (L) {
    // The logo strip is flat lid face — paint over the removed inlay, kept inside the outline.
    ctx.save();
    ctx.clip(outline, "evenodd");
    ctx.beginPath();
    ctx.rect(L.x, L.y, L.w, L.h);
    ctx.clip();
    paintFace();
    ctx.restore();
  }

  if (L && logo) {
    ctx.drawImage(logo, L.x, L.y, L.w, L.h);
  }

  if (L && opts.guides) {
    ctx.setLineDash([0.8, 0.6]);
    ctx.lineWidth = Math.max(0.12, 1.5 / scale);
    ctx.strokeStyle = "rgba(214,54,28,0.95)";
    ctx.strokeRect(L.x, L.y, L.w, L.h);
  }
  ctx.restore();
}
