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
 * Without Stripe keys, local development uses a simulated checkout so the whole
 * flow can be reviewed. This is never available in production.
 */
export function mockCheckoutEnabled(): boolean {
  return !stripeConfigured() && !isProd;
}

export function adminEmail(): string | undefined {
  return process.env.ADMIN_NOTIFICATION_EMAIL || undefined;
}
