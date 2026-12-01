/**
 * File-type detection by content ("magic bytes"), not by the name or the
 * browser-reported MIME type, which are both trivially spoofed.
 */
export type LogoMime = "image/png" | "image/jpeg" | "image/svg+xml";

export const ALLOWED_LOGO_MIMES: readonly LogoMime[] = ["image/png", "image/jpeg", "image/svg+xml"];
export const LOGO_EXTENSIONS: Record<LogoMime, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/svg+xml": "svg",
};

export function sniffImageType(bytes: Uint8Array): LogoMime | null {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
      bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) {
    return "image/png";
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  const head = new TextDecoder("utf-8", { fatal: false })
    .decode(bytes.subarray(0, 1024))
    .replace(/^﻿/, "")
    .trimStart()
    .toLowerCase();
  if (head.startsWith("<svg") || ((head.startsWith("<?xml") || head.startsWith("<!--") || head.startsWith("<!doctype svg")) && head.includes("<svg"))) {
    return "image/svg+xml";
  }
  return null;
}

/**
 * Rejects SVGs with active content. Uploaded SVGs are additionally served with
 * a sandboxing Content-Security-Policy, so this is defence in depth.
 */
export function svgIsSafe(svgText: string): { ok: true } | { ok: false; reason: string } {
  const s = svgText.toLowerCase();
  const checks: [RegExp, string][] = [
    [/<script[\s>]/, "scripts"],
    [/\son[a-z]+\s*=/, "event handlers"],
    [/javascript:/, "javascript: links"],
    [/<foreignobject[\s>]/, "embedded HTML"],
    [/<iframe|<embed|<object/, "embedded content"],
    [/<!entity/, "XML entities"],
    [/(xlink:)?href\s*=\s*["']\s*(https?:|\/\/|data:text)/, "external references"],
  ];
  for (const [re, reason] of checks) {
    if (re.test(s)) return { ok: false, reason: `SVG contains ${reason}. Please export a plain SVG or upload a PNG.` };
  }
  if (!s.includes("<svg")) return { ok: false, reason: "Not a valid SVG file." };
  return { ok: true };
}
