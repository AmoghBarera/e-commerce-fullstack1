# Northline — full-stack commerce (Next.js)

Custom stack (not Shopify/WooCommerce) so you own search, reviews, checkout, and APIs end-to-end. **Stripe Checkout** keeps card data off your servers (SAQ A–aligned flow). **Prisma + SQLite** work locally; switch `DATABASE_URL` and the Prisma provider to **PostgreSQL** for production.

## Quick start

```bash
cd ecommerce-app
cp .env.example .env
# Edit .env — at minimum keep DATABASE_URL; add Stripe keys when testing checkout
npm install
npx prisma db push
npm run db:seed
npm run dev
```

- Storefront: [http://localhost:3000](http://localhost:3000)  
- Admin (review moderation): [http://localhost:3000/admin/login](http://localhost:3000/admin/login)  
  - Default dev password: `changeme` (hash is in your local `.env` as `ADMIN_PASSWORD_HASH`). **Change this before any shared or production deploy.**

## Features implemented

| Area | Details |
|------|---------|
| **Search & filters** | Query string drives server-side Prisma queries with indexes on category, price, brand, color, material, name. |
| **Reviews** | Submit → `PENDING`; admin approves/rejects; approved reviews render on PDP + **Product / Review / AggregateRating** JSON-LD. |
| **Checkout** | Server creates **Order** + Stripe Checkout Session; **webhook** marks `PAID` and decrements stock. |
| **API (mobile-ready)** | `GET /api/v1/products`, `GET /api/v1/products/[slug]`, `GET /api/v1/categories`, `GET /api/v1/facets` — JSON, CORS-friendly for same-origin; add `Access-Control-Allow-Origin` if you host the app and native app on different origins. |
| **Security** | Zod on JSON bodies; HTML stripped from review text; security headers + CSP in `middleware.ts`; httpOnly admin cookie (JWT via `jose`). |

## Environment variables

See `.env.example`. Required for real payments:

- `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (optional on storefront until you add Elements), `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_APP_URL` — canonical site URL (Stripe redirect URLs)

Admin:

- `ADMIN_SESSION_SECRET` — **≥ 32 characters**
- `ADMIN_PASSWORD_HASH` — bcrypt hash of the admin password (`node -e "console.log(require('bcryptjs').hashSync('your-password',10))"`)

## Stripe webhook (local)

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copy the signing secret into `STRIPE_WEBHOOK_SECRET`.

## Production database (PostgreSQL)

1. Create a Postgres database and set `DATABASE_URL`.
2. In `prisma/schema.prisma`, change:

   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

3. Run `npx prisma migrate dev` (or `migrate deploy` in CI).

For **very large** catalogues, add **Meilisearch** or **Typesense** (or hosted Algolia): sync products on write, query the engine from `/api/v1/products`, and keep Prisma as source of truth.

## Deployment checklist

- [ ] Node 20+ (LTS) on the host  
- [ ] `npm run build` — includes Prisma client generation via `postinstall`  
- [ ] Set all env vars on the host (never commit `.env`)  
- [ ] HTTPS termination (reverse proxy or platform TLS)  
- [ ] Stripe webhook endpoint URL pointing to `/api/webhooks/stripe`  
- [ ] Rotate `ADMIN_SESSION_SECRET` and admin password  
- [ ] Tighten CSP in `middleware.ts` (e.g. nonces for `script-src` in production)

## Core Web Vitals

Server Components for listings/PDP, `next/image` for media, minimal client JS on catalog pages. After deploy, verify in [PageSpeed Insights](https://pagespeed.web.dev/) and tune images/fonts as needed.

## Version control

This app was initialized with Git in `ecommerce-app/`. If your parent folder name has spaces, keep the repo rooted here or rename the parent to a URL-safe path for fewer tooling edge cases.

## Hand-off walk-through (5 minutes)

1. **Customer journey** — Home → Shop → filters/search → product page → add to cart (localStorage) → cart → enter email → Stripe Checkout → success page.  
2. **Reviews** — Customer submits review; it stays pending until **Admin → Reviews** approves it; then it appears on the PDP and in structured data.  
3. **Payments** — Order is `PENDING_PAYMENT` until Stripe sends `checkout.session.completed`; webhook sets `PAID` and reduces inventory.  
4. **Mobile app** — Use the versioned JSON endpoints under `/api/v1/*` with the same validation and business rules; add OAuth or API keys as a next step if the API is exposed publicly.

---

**Why not Shopify/WooCommerce here?** They excel at time-to-market and ecosystems. This repo optimizes for **full control** over search UX, review moderation + schema, and a **clean REST surface** for mobile—without SaaS lock-in—at the cost of you operating the app and database.
