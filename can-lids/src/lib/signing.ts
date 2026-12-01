import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { appSecret } from "./env";
import { SITE } from "@/config/site";

export function hmac(data: string, purpose: string): string {
  return createHmac("sha256", `${purpose}:${appSecret()}`).update(data).digest("base64url");
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/**
 * A time-limited URL for a stored file (logo, preview or proof), e.g. for
 * thumbnails in emails. Files are never public without a valid signature.
 */
export function signedFileUrl(key: string, ttlSeconds = 60 * 60 * 24 * 180, absolute = true): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = hmac(`${key}:${exp}`, "file");
  const path = `/api/files/${key.split("/").map(encodeURIComponent).join("/")}?exp=${exp}&sig=${sig}`;
  return absolute ? `${SITE.url}${path}` : path;
}

export function verifyFileSignature(key: string, exp: string | null, sig: string | null): boolean {
  if (!exp || !sig || !/^\d+$/.test(exp)) return false;
  if (Number(exp) < Math.floor(Date.now() / 1000)) return false;
  return safeEqual(hmac(`${key}:${exp}`, "file"), sig);
}
