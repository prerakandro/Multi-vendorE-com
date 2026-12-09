# Marketplace — Multi-Vendor E-Commerce Platform

An unbranded, production-oriented **multi-vendor marketplace**: many sellers, one
storefront, one cart, per-seller fulfillment, commission, and payouts. Built on
**Next.js + Supabase**, deployed on **Vercel**.

> **Milestone 1 (this deliverable): foundation only** — planning, UI/UX, architecture,
> database schema/ERD, API spec, repo + deployment setup. Full authentication, catalog,
> checkout, and payment logic arrive in Milestones 2–6.

## Stack
- **Frontend:** Next.js (App Router, TypeScript), Tailwind CSS
- **Backend:** Supabase — PostgreSQL + Auth + Storage (with Row Level Security)
- **Server logic:** Next.js Route Handlers under `/api/v1` (service role for trusted work)
- **State:** Zustand + TanStack Query · **Email:** Resend · **Deploy:** Vercel
- Optional: Upstash Redis (rate limiting), Vercel Schedules (cron)

> ℹ️ The original brief specified MongoDB/Mongoose (MERN). Per client request this
> uses **Supabase (PostgreSQL)**. See `docs/01-prd-feature-scope.md` — this needs
> client sign-off as part of Milestone 1 acceptance.

## Documentation (Milestone 1 deliverables)
| Doc | Contents |
|---|---|
| [`docs/01-prd-feature-scope.md`](docs/01-prd-feature-scope.md) | Finalized PRD, roles, features, money model, roadmap |
| [`docs/02-sitemap-user-flows.md`](docs/02-sitemap-user-flows.md) | Sitemap + buyer/seller/admin flow diagrams |
| [`docs/03-database-erd.md`](docs/03-database-erd.md) | ERD + table reference |
| [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) | Runnable schema + RLS |
| [`docs/04-api-architecture.md`](docs/04-api-architecture.md) | API layers + endpoint groups |
| [`docs/openapi.yaml`](docs/openapi.yaml) | OpenAPI spec for `/api/v1` |
| [`docs/05-tech-stack.md`](docs/05-tech-stack.md) | Technology choices |
| [`docs/06-deployment.md`](docs/06-deployment.md) | Supabase + Vercel setup |

## Project structure
```
src/
  app/
    (shop)/            Buyer storefront (home, products, product, cart, checkout, login, sell, account)
    seller/            Seller center (dashboard, …)
    admin/             Admin console (dashboard, …)
    api/v1/            Server Route Handlers (sample: auth/role)
  components/ui.tsx    Reusable component library (design system)
  lib/
    supabase/          client (browser), server (SSR), admin (service role)
    money.ts, mock.ts  helpers + prototype mock data
supabase/migrations/   SQL schema + RLS
docs/                  Milestone 1 documentation
```

## Local setup
1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Create a Supabase project** and apply the schema — see `docs/06-deployment.md`.
3. **Environment**
   ```bash
   cp .env.example .env.local   # fill in Supabase URL + keys, Resend, APP_URL
   ```
4. **Run**
   ```bash
   npm run dev        # http://localhost:3000
   npm run typecheck  # type safety
   npm run build      # production build
   ```

The UI prototype runs without Supabase (screens use mock data). Live data wiring
begins in Milestone 2.

## Deployment
Import the repo into Vercel, add the env vars to Production + Preview, and deploy.
Full steps in `docs/06-deployment.md`.

## Design notes
- **Unbranded:** placeholder name **“Marketplace”**, no logo/favicon/developer branding.
- **Theme:** grayscale + one accent color (`tailwind.config.ts` → `accent`), easy to re-theme.
- **States:** the component library includes loading, empty, and error states.
- **Serverless only:** no VPS, Docker, Nginx, or long-running workers.
