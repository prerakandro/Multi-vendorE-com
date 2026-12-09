# Multi-Vendor E-Commerce Marketplace — PRD & Feature Scope

> Milestone 1 deliverable. This document finalizes scope, roles, and functional
> requirements. It is the single source of truth the other Milestone 1 documents
> (sitemap, ERD, API, tech stack) are derived from.

## 1. Product summary

A production-ready **multi-vendor marketplace**: many independent sellers list
products in one storefront, buyers browse across all sellers and check out with a
single cart, and the platform takes a commission on each sale and pays sellers out
on a schedule. The platform is **unbranded** — the placeholder name is
**"Marketplace"** with no logo, favicon, or developer branding.

### Stack decision (project-specific)

The original brief specified MongoDB Atlas + Mongoose (MERN). **This build uses
Supabase (PostgreSQL) as the backend** at the client's request:

- **Database:** Supabase PostgreSQL (relational; the ERD replaces the Mongoose models).
- **Auth:** Supabase Auth (email/password + roles), enforced with Row Level Security.
- **Storage:** Supabase Storage (product images, store assets, review photos).
- **Frontend:** Next.js (App Router) on Vercel.
- **Server logic:** Next.js Route Handlers under `/api/v1` for anything that must run
  server-side with the service role (payments, payouts, commission math, webhooks).

> ⚠️ This is a deliberate deviation from the MERN brief. The acceptance criteria
> require **client approval of the finalized PRD** — the Postgres/Supabase decision
> must be approved before Milestone 2.

## 2. Roles

| Role | Who | Core capability |
|---|---|---|
| **Buyer** | Public shopper (default role on signup) | Browse, search, cart, checkout, review, track orders |
| **Seller** | Vendor, after onboarding + admin approval | Manage a store, products, their orders, view earnings/payouts |
| **Admin** | Platform operator | Approve sellers, moderate products, manage categories, commission, payouts, settings |

A single user account has exactly one primary role. A buyer can **apply to become a
seller**; approval grants the seller role while keeping buyer abilities.

## 3. Functional requirements

### 3.1 Buyer
- **Accounts:** register, log in, log out, password reset, email verification, profile edit, saved addresses.
- **Discovery:** homepage with featured/category sections; product listing with search, category filter, price filter, rating filter, sort; product detail page with gallery, variants, price, stock, seller info, reviews.
- **Cart:** add/update/remove items across multiple sellers in one cart; cart persists for logged-in users; quantity respects stock.
- **Checkout:** choose address, review order, apply coupon, pay; order splits into one **sub-order per seller** automatically.
- **Orders:** order history, order detail with per-seller status, cancel (pre-shipment per policy), reorder.
- **Reviews:** leave a rating + text review (and optional photo) on **delivered** products only; one review per buyer per product.
- **Notifications:** order status updates, payout/coupon messages (in-app; email via Resend).

### 3.2 Seller
- **Onboarding:** apply with store name, description, logo, payout details; status `pending → approved/rejected` by admin.
- **Dashboard:** sales summary, recent orders, low-stock alerts, earnings snapshot.
- **Products:** full CRUD, draft/publish, images (Supabase Storage), variants, price, stock, category, status. Edits to price/stock are immediate; new products may require admin review (configurable).
- **Orders:** list sub-orders addressed to this seller, update fulfillment status (`processing → shipped → delivered`), add tracking.
- **Earnings & payouts:** ledger of credits (sales − commission) and debits (refunds); request/track payouts; payout history.
- **Store settings:** store profile, policies, logo/banner, active/inactive toggle.

### 3.3 Admin
- **Seller management:** review applications, approve/reject/suspend, view each store.
- **Buyer management:** list, search, suspend/reactivate accounts.
- **Catalog:** category CRUD (tree), product moderation (approve/hide/remove), featured flags.
- **Orders:** view all orders and sub-orders, intervene on disputes/refunds.
- **Commission:** set global and per-category/per-seller commission rates.
- **Payouts:** review payout requests, mark paid, view the platform ledger.
- **Coupons:** create/manage platform or seller coupons.
- **Platform settings:** currency, tax/shipping defaults, feature flags, legal pages.
- **Audit log:** every sensitive admin/seller action is recorded.

## 4. Non-functional requirements
- **Serverless-only** (Vercel). No VPS, Docker, Nginx, or persistent background workers.
  Scheduled work (e.g. payout batching) uses **Vercel Schedules**, not long-running workers.
- **Security:** Supabase RLS on every table; service-role key used only in server code; input validation on all writes; rate limiting on auth and write endpoints (Upstash Redis, optional).
- **Performance:** indexed queries, pagination on all list endpoints, image optimization via Next.js + Supabase Storage transforms.
- **Accessibility & responsiveness:** WCAG-minded, fully responsive desktop + mobile.
- **Observability:** structured logging in Route Handlers; audit log table for business actions.

## 5. Money model (defined now, built later)
- **Commission:** platform keeps a % of each item's sale price (global default, overridable per category/seller).
- **Seller earning per item** = `price × qty × (1 − commission_rate)`.
- **Ledger:** every settled sub-order writes seller **credit** entries; refunds write **debit** entries. Seller **balance** = sum of ledger entries not yet paid out.
- **Payout:** seller requests a payout of available balance; admin approves and marks paid; a payout references the ledger entries it settles.
- All amounts stored as **integer minor units** (e.g. paise/cents) to avoid floating-point errors.

## 6. Explicitly OUT of scope for Milestone 1
Per the brief, Milestone 1 is **foundation only**. Do **not** implement complete
auth, product management, checkout, or payment logic yet. Milestone 1 delivers:
planning, UI/UX, architecture, database schema/ERD, API spec, repo + deployment setup.

## 7. Milestone roadmap
1. **M1 — Discovery, UI/UX & Architecture** *(this milestone)*
2. **M2 — Authentication & User Management** (Supabase Auth, roles, seller onboarding)
3. **M3 — Catalog** (categories, products, media, search/filter)
4. **M4 — Cart, Checkout & Orders** (multi-seller cart, sub-orders, coupons)
5. **M5 — Payments, Commission, Ledger & Payouts**
6. **M6 — Admin, Reviews, Notifications, Hardening & Launch**

## 8. Acceptance criteria (Milestone 1)
- [ ] Client approves this finalized PRD & feature scope **(including the Supabase deviation)**.
- [ ] High-fidelity designs completed for all key screens.
- [ ] Database ERD and API specification reviewed and approved.
- [ ] Git repository created and accessible.
- [ ] Vercel preview/staging environment configured.
- [ ] Architecture ready for Milestone 2.
