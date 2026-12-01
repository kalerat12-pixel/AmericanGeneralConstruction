/**
 * Browser-side logo processing. Turns any uploaded logo (PNG/JPG/SVG) into a
 * single-color "engraving mask" sized to the 33 × 12 mm print area — exactly
 * what a two-color print can reproduce.
 */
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

// --- Color helpers ---------------------------------------------------------

export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
    Math.round(amount >= 0 ? v + (255 - v) * amount : v * (1 + amount)),
  );
  return `#${ch.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Draws a top-down view of the lid with the logo engraved in the centre.
 * Proportions follow the real part: ~58 mm across, 33 × 12 mm logo area.
 */
export function drawLidTop(
  ctx: CanvasRenderingContext2D,
  size: number,
  lidHex: string,
  logo: HTMLCanvasElement | null,
  opts: { guides?: boolean; background?: string } = {},
) {
  const LID_D = 58.4;
  const TOP_D = 52.4;
  const cx = size / 2;
  const cy = size / 2;
  const mm = (size * 0.86) / LID_D;
  const R = (LID_D / 2) * mm;
  const r = (TOP_D / 2) * mm;

  ctx.clearRect(0, 0, size, size);
  if (opts.background) {
    ctx.fillStyle = opts.background;
    ctx.fillRect(0, 0, size, size);
  }

  // Soft contact shadow
  ctx.save();
  ctx.shadowColor = "rgba(14,15,17,0.22)";
  ctx.shadowBlur = size * 0.05;
  ctx.shadowOffsetY = size * 0.025;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = lidHex;
  ctx.fill();
  ctx.restore();

  // Raised outer rim
  const rim = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  rim.addColorStop(0, shade(lidHex, 0.22));
  rim.addColorStop(0.5, lidHex);
  rim.addColorStop(1, shade(lidHex, -0.28));
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = rim;
  ctx.fill();

  // Inner bevel ring
  ctx.beginPath();
  ctx.arc(cx, cy, r + mm * 0.9, 0, Math.PI * 2);
  const bevel = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  bevel.addColorStop(0, shade(lidHex, -0.25));
  bevel.addColorStop(1, shade(lidHex, 0.18));
  ctx.fillStyle = bevel;
  ctx.fill();

  // Flat top
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const top = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.1, cx, cy, r * 1.05);
  top.addColorStop(0, shade(lidHex, 0.1));
  top.addColorStop(1, shade(lidHex, -0.06));
  ctx.fillStyle = top;
  ctx.fill();

  // Fine print-layer texture
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.05;
  ctx.strokeStyle = shade(lidHex, -0.5);
  ctx.lineWidth = Math.max(1, size / 900);
  for (let y = cy - r; y < cy + r; y += Math.max(2, mm * 0.4)) {
    ctx.beginPath();
    ctx.moveTo(cx - r, y);
    ctx.lineTo(cx + r, y);
    ctx.stroke();
  }
  ctx.restore();

  const lw = LOGO_AREA_MM.w * mm;
  const lh = LOGO_AREA_MM.h * mm;
  const lx = cx - lw / 2;
  const ly = cy - lh / 2;

  if (logo) {
    // Engraved look: a thin dark inner edge, then the colored inlay.
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.filter = "brightness(0)";
    ctx.drawImage(logo, lx, ly - Math.max(1, mm * 0.12), lw, lh);
    ctx.restore();
    ctx.drawImage(logo, lx, ly, lw, lh);
  }

  if (opts.guides) {
    ctx.save();
    ctx.setLineDash([size / 90, size / 120]);
    ctx.lineWidth = Math.max(1, size / 400);
    ctx.strokeStyle = "rgba(214,54,28,0.9)";
    ctx.strokeRect(lx, ly, lw, lh);
    ctx.restore();
  }
}
