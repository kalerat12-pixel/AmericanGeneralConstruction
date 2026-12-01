import "server-only";

const DEV_SECRET = "dev-only-insecure-secret-change-me-0123456789";
let warned = false;

/** Secret used to sign file URLs and admin sessions. */
export function appSecret(): string {
  const s = process.env.APP_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error("APP_SECRET must be set to a random string of at least 32 characters.");
  }
  if (!warned) {
    console.warn("[env] APP_SECRET is not set (or < 32 chars) — using an insecure development secret.");
    warned = true;
  }
  return DEV_SECRET;
}

export const isProd = process.env.NODE_ENV === "production";

export function stripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

/**
 * Without Stripe keys, a simulated checkout lets the whole flow be reviewed:
 * always in local development, and on Vercel *preview* deployments only when
 * ALLOW_MOCK_CHECKOUT=true. Never on production deployments.
 */
export function mockCheckoutEnabled(): boolean {
  if (stripeConfigured()) return false;
  if (!isProd) return true;
  return process.env.VERCEL_ENV === "preview" && process.env.ALLOW_MOCK_CHECKOUT === "true";
}

export function adminEmail(): string | undefined {
  return process.env.ADMIN_NOTIFICATION_EMAIL || undefined;
}
