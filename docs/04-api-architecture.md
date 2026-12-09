# API Architecture

> Milestone 1 deliverable. The machine-readable spec for the custom endpoints is in
> [`docs/openapi.yaml`](./openapi.yaml). All custom routes are versioned under `/api/v1`.

## 1. Two layers

With Supabase as the backend, the API is split in two:

1. **Supabase auto-API (PostgREST + GoTrue).** Reads and simple owner-scoped writes go
   straight from the browser through `supabase-js`, protected by **RLS**. This covers
   most buyer/seller/admin reads (product listing, product detail, cart, own orders,
   own products, notifications) with no hand-written endpoint.
2. **Custom Route Handlers under `/api/v1`.** Anything that must be trusted,
   transactional, or use the **service-role key** lives in Next.js Route Handlers:
   checkout, payments, commission + ledger math, payouts, seller approval,
   coupon validation, webhooks, and admin actions. These run server-side only.

> Rule of thumb: if a browser could tamper with it and cause money or trust harm,
> it is a `/api/v1` Route Handler with server-side validation — never a direct client write.

## 2. Conventions
- **Base path:** `/api/v1`. **Format:** JSON. **Auth:** Supabase session cookie
  (verified server-side); admin/seller routes re-check role from `profiles`.
- **Errors:** `{ "error": { "code": "string", "message": "string" } }` with proper HTTP status.
- **Lists:** cursor or `?page=&limit=` pagination; every list is bounded.
- **Idempotency:** payment/payout/webhook writes use an idempotency key.
- **Money:** integer minor units in all payloads.

## 3. Endpoint groups

| Group | Layer | Notes |
|---|---|---|
| **Auth** | Supabase Auth + `/api/v1/auth/*` | Signup/login/reset via Supabase; `/auth/role` returns the caller's role/profile. |
| **Users** | Supabase + `/api/v1/users/me` | Profile read/update; addresses CRUD (RLS). |
| **Sellers** | `/api/v1/sellers/*` | Apply (`POST /sellers/apply`), public store read (Supabase), admin approve/reject (`/admin`). |
| **Products** | Supabase (read) + `/api/v1/products/*` (write) | Seller CRUD, publish, image upload URLs. Public read via Supabase. |
| **Categories** | Supabase (read) + `/api/v1/admin/categories/*` | Admin-managed tree. |
| **Cart** | Supabase (RLS) | Direct client; `cart_items` owner-scoped. |
| **Orders** | `/api/v1/orders/*` | `POST /orders` creates order + sub-orders (server). Reads via Supabase. |
| **Payments** | `/api/v1/payments/*` | Init payment, provider webhook, refund (server, service role). |
| **Reviews** | Supabase (read) + `/api/v1/reviews` (write) | Write checks delivered purchase server-side. |
| **Payouts** | `/api/v1/payouts/*` + `/api/v1/admin/payouts/*` | Seller requests; admin approves/marks paid; settles ledger. |
| **Admin** | `/api/v1/admin/*` | Sellers, buyers, product moderation, commission, settings, audit. |
| **Notifications** | Supabase (read/mark) + server writes | Server emits; client reads/marks read. |

## 4. Representative custom endpoints
```
POST   /api/v1/sellers/apply                 # buyer -> pending seller application
POST   /api/v1/admin/sellers/:id/approve     # admin approves/rejects
PATCH  /api/v1/products/:id                   # seller edits own product
POST   /api/v1/products/:id/images           # returns a signed Storage upload URL
POST   /api/v1/orders                         # checkout: create order + sub-orders (txn)
POST   /api/v1/payments/intent                # create a payment intent for an order
POST   /api/v1/payments/webhook               # provider -> mark paid, write ledger
POST   /api/v1/reviews                        # create review (verifies delivery)
POST   /api/v1/payouts                        # seller requests payout of balance
POST   /api/v1/admin/payouts/:id/pay          # admin marks paid, settles ledger
GET    /api/v1/admin/metrics                  # dashboard aggregates
```
Full request/response shapes: see `openapi.yaml`.

## 5. Serverless & scheduling
All handlers are stateless Vercel functions. Recurring work (payout batch reminders,
abandoned-cart cleanup, rating recompute) uses **Vercel Schedules**, not background
workers. Optional **Upstash Redis** provides rate limiting and short-lived caching.
