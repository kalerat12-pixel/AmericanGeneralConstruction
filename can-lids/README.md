# Lidmark — custom logo can lids

E-commerce site for one product: 3D-printed PETG clip-on lids that cover the drink
opening on standard 12 oz and 16 oz cans (202 can end), with the customer's logo
engraved into the top (one color per lid). Sold from 1 lid ($5) with volume discounts up to 40%.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Prisma 7 (SQLite locally, Postgres-ready)
· Stripe Checkout · Resend · three.js · local or S3-compatible file storage.

---

## Site map

| Route | What it is |
|---|---|
| `/` | Landing page: hero, how it works, product, use cases, pricing, gallery, reviews, FAQ |
| `/design` | Customizer + order form: logo upload, colors, quantity (with volume pricing), live 2D/3D preview, details |
| `/checkout/mock` | **Dev only** simulated checkout when Stripe keys aren't set (404 in production) |
| `/order/confirmation` | Thank-you page after payment |
| `/proof/[token]` | Customer reviews and approves (or requests changes to) their proof |
| `/faq`, `/contact`, `/terms`, `/privacy`, `/shipping-returns` | Content pages |
| `/admin` | Password-protected order dashboard (`/admin/login`) |
| `/admin/orders/[id]` | Order detail: logo download, send proof, status + tracking |
| `/admin/outbox` | **Dev only** preview of emails when `RESEND_API_KEY` isn't set |
| `/sitemap.xml`, `/robots.txt` | SEO |

## Order lifecycle

```
Awaiting payment ──(Stripe paid)──▶ New ──(admin sends proof)──▶ Proof sent
   ──(customer approves)──▶ Approved ──▶ Printing ──▶ Shipped (tracking)
```

Every status change can email the customer (checkbox in admin). The customer gets:
order confirmation (with a preview thumbnail + next steps), proof ready, approved,
printing, shipped (with tracking link). You get: new order, proof approved / changes
requested, contact-form messages.

---

## Run it locally

Requires Node.js 20+.

```bash
cd can-lids
cp .env.example .env
```

Edit `.env` and set at least `APP_SECRET` (`openssl rand -base64 48`) and `ADMIN_PASSWORD`. Then:

```bash
npm install
```

```bash
npx prisma migrate deploy
```

```bash
npm run dev
```

Open http://localhost:3000. Without Stripe and Resend keys everything still works:

- **Checkout** uses a simulated payment page (development only).
- **Emails** are saved to `storage/outbox/` and viewable at http://localhost:3000/admin/outbox.
- **Logos** are stored in `storage/` (not publicly accessible).

### Test real Stripe payments (test mode)

1. Put your test keys in `.env`: `STRIPE_SECRET_KEY=sk_test_...`
2. Forward webhooks with the Stripe CLI and copy the printed `whsec_...` into `STRIPE_WEBHOOK_SECRET`:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

3. Restart `npm run dev` and pay with card `4242 4242 4242 4242`, any future date, any CVC.

---

## Changing things

| To change… | Edit |
|---|---|
| Base price per lid, volume discount tiers, max quantity, shipping rate + free-shipping threshold, turnaround | `src/config/pricing.ts` |
| The six filament colors | `src/config/colors.ts` |
| Brand name, support email, phone, "Made in USA" text | `src/config/site.ts` (+ `.env`) |
| FAQ | `src/content/faq.ts` |
| Testimonials (placeholders!) and gallery captions | `src/content/marketing.ts` |
| Legal pages (template text — get them reviewed) | `src/app/(site)/terms`, `privacy`, `shipping-returns` |
| Product photos | Replace files in `public/images/` (same names) |

The server **never trusts prices from the browser**: `/api/checkout` looks up the
quantity and its discount tier in `src/config/pricing.ts`, computes subtotal + shipping itself, and sends
those amounts to Stripe. The webhook double-checks the amount paid.

### The lid model

`assets/can-lid.stl` is the **blank display model** (your lid with the logo removed).
It's generated from your production STL:

```bash
node scripts/prepare-lid.mjs path/to/YourLid_with_logo.stl
```

That script removes the 0.6 mm logo inlay, writes `assets/can-lid.stl`, and traces the
top-view outline + logo area into `src/config/lid-shape.json` (used by the 2D
preview). Placement constants (where the can's axis is, which surface rests on the
rim) live in `src/config/lid.ts` — re-check them if the lid design changes.

### Product images

The images in `public/images/` are **placeholders rendered from the STL** with made-up
sample brands (`public/images/logos/*.svg`). Replace them with real photography any time.
To re-render them (e.g. after changing the lid model or colors):

```bash
npm i -D playwright && npx playwright install chromium
```

```bash
npm run images:render
```

---

## Deploy to Vercel

The preview deployment uses **Supabase Postgres** (orders) and a **private Vercel Blob
store** (logos, previews, proofs, dev email outbox).

### Database (Postgres)

`prisma/schema.prisma` (SQLite) is the source of truth. `scripts/sync-prisma-schemas.mjs`
generates `prisma/postgres/schema.prisma`, and `prisma.config.ts` / `src/lib/db.ts` switch
to Postgres automatically when `DATABASE_URL` starts with `postgres://` or `postgresql://`.
Postgres migrations live in `prisma/postgres/migrations/`.

On Supabase, use the **transaction pooler** (port 6543) URL with a dedicated login role:

```
postgresql://ROLE.PROJECT_REF:PASSWORD@aws-N-REGION.pooler.supabase.com:6543/postgres?uselibpqcompat=true&sslmode=require
```

Copy the exact pooler host (`aws-0`, `aws-1` or `aws-2`, plus region) from Supabase → **Connect** → Transaction pooler.
Using the wrong cluster gives the error `tenant/user ... not found`.

The tables are owned by that role with row-level security enabled and no grants to
Supabase's `anon` / `authenticated` roles, so the Supabase REST API can't read them.
(`sslmode=require` encrypts the connection; to also verify the server certificate,
download Supabase's CA certificate and use `sslmode=verify-full&sslrootcert=...`.)

After changing the schema: edit `prisma/schema.prisma`, run `npm run db:migrate` locally
(SQLite), then create the Postgres migration and apply it with a session-pooler URL (port 5432):

```bash
DATABASE_URL="postgresql://..." npx prisma migrate dev --create-only --name your_change
```

```bash
DATABASE_URL="postgresql://..." npx prisma migrate deploy
```

### File storage

`STORAGE_DRIVER=vercel-blob` uses the `BLOB_READ_WRITE_TOKEN` that Vercel adds when a
Blob store is connected to the project. Use a **private** store. Logos upload straight
from the browser to Blob (via short-lived tokens from `/api/uploads/blob`), so the
10 MB limit isn't affected by Vercel's 4.5 MB request limit. `STORAGE_DRIVER=s3` works
too (AWS S3, Cloudflare R2, …).

### Vercel project settings

- **Root Directory:** `can-lids` · Framework: Next.js · default build command.
- **Environment variables:** see `.env.example`. Required: `APP_SECRET`, `DATABASE_URL`,
  `ADMIN_PASSWORD`, `STORAGE_DRIVER`, `BLOB_READ_WRITE_TOKEN` (automatic),
  `NEXT_PUBLIC_SITE_URL` (your domain, for production).
- **Previews without Stripe:** set `ALLOW_MOCK_CHECKOUT=true` for the *Preview*
  environment to use the simulated checkout. It never works on production deployments.

### Going live

1. Add your domain and set `NEXT_PUBLIC_SITE_URL`.
2. Stripe: set `STRIPE_SECRET_KEY` and add a webhook for
   `https://YOUR-DOMAIN/api/webhooks/stripe` with events `checkout.session.completed`,
   `checkout.session.async_payment_succeeded` and `checkout.session.expired`; put its
   signing secret in `STRIPE_WEBHOOK_SECRET`.
3. Email: verify your domain in Resend, then set `RESEND_API_KEY`, `EMAIL_FROM` and
   `ADMIN_NOTIFICATION_EMAIL`.

## Security notes

- All form input is validated on the server with zod; prices are computed server-side.
- Uploaded files are checked by content (magic bytes), size-limited while streaming,
  and SVGs with scripts/external references are rejected. Files are never public:
  they're served only through HMAC-signed, expiring URLs (or to a signed-in admin),
  with a sandboxing Content-Security-Policy.
- Admin sessions are HMAC-signed, httpOnly cookies (12 h); changing `ADMIN_PASSWORD`
  signs everyone out. Login, upload, checkout and contact are rate-limited
  (in-memory, per server instance — use Redis/Upstash for a shared limit at scale).
- Unused uploads expire after 24 h; you can periodically delete `Upload` rows with
  no `orderId` and their files.
