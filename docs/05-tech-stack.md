# Technology Stack

> Milestone 1 deliverable. The stack is Vercel-serverless-compatible: **no VPS,
> Docker, Nginx, or persistent background workers.**

| Layer | Choice | Why |
|---|---|---|
| Frontend framework | **Next.js (App Router), React, TypeScript** | SSR/ISR, Route Handlers for the API layer, first-class on Vercel |
| Styling | **Tailwind CSS** | Utility-first, fast, consistent design tokens; unbranded theme |
| State management | **Zustand** (client) + React Server Components + TanStack Query for server cache | Lightweight cart/UI state; RSC covers most data so a heavy store isn't needed |
| Backend | **Supabase** (PostgreSQL + Auth + Storage) | Replaces MongoDB per client request; RLS, managed auth, object storage, auto REST |
| Server logic | **Next.js Route Handlers** (`/api/v1`) with Supabase service role | Trusted, transactional work (checkout, payments, payouts) |
| Email | **Resend** | Transactional email (verification, order, payout) |
| Caching / rate limit | **Upstash Redis** (optional) | Serverless Redis for rate limiting and short caches |
| Scheduling | **Vercel Schedules** | Cron-style jobs without workers |
| Deployment | **Vercel** | Preview + production, Git-based deploys |
| Images | **Supabase Storage** (+ Next.js Image) | Product/store/review media; signed upload URLs |

### Notes on the brief
- The brief listed **MongoDB Atlas + Mongoose** and **Redux Toolkit or Zustand** and
  **Cloudinary or Vercel Blob**. This build uses **Supabase** (client's request) for
  DB/Auth/Storage, **Zustand** for state, and **Supabase Storage** for images instead
  of Cloudinary. These deviations are called out in the PRD for client sign-off.
- Everything remains serverless and Vercel-native, satisfying the architecture constraint.

### Key dependencies (planned)
```
next, react, react-dom, typescript
@supabase/supabase-js, @supabase/ssr
tailwindcss, postcss, autoprefixer
zustand, @tanstack/react-query, zod
resend
@upstash/redis, @upstash/ratelimit   (optional)
```
