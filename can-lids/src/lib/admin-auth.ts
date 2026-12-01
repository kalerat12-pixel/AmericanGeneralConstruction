import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash } from "node:crypto";
import { hmac, safeEqual } from "@/lib/signing";

export const ADMIN_COOKIE = "lm_admin";
const SESSION_HOURS = 12;

export function adminPasswordConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

/** Constant-time password check (hash both sides so lengths match). */
export function checkAdminPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const a = createHash("sha256").update(input).digest("hex");
  const b = createHash("sha256").update(expected).digest("hex");
  return safeEqual(a, b);
}

/**
 * Session token = "<expiry>.<signature>". The signature also covers a hash of
 * the current password, so changing ADMIN_PASSWORD logs everyone out.
 */
function sign(exp: number): string {
  const pwHash = createHash("sha256").update(process.env.ADMIN_PASSWORD ?? "").digest("base64url");
  return hmac(`${exp}:${pwHash}`, "admin-session");
}

export function createSessionToken(): { value: string; maxAge: number } {
  const maxAge = SESSION_HOURS * 3600;
  const exp = Math.floor(Date.now() / 1000) + maxAge;
  return { value: `${exp}.${sign(exp)}`, maxAge };
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !adminPasswordConfigured()) return false;
  const [expStr, sig] = token.split(".");
  if (!expStr || !sig || !/^\d+$/.test(expStr)) return false;
  const exp = Number(expStr);
  if (exp < Math.floor(Date.now() / 1000)) return false;
  return safeEqual(sign(exp), sig);
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return verifySessionToken(jar.get(ADMIN_COOKIE)?.value);
}

/** Call at the top of every admin page, server action and admin route. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}
