# Repository & Deployment Setup

> Milestone 1 deliverable. Covers Supabase setup, environment variables, and Vercel
> staging + production. Everything is serverless; no VPS/Docker/Nginx.

## 1. Create the Supabase project
1. Sign in at [supabase.com](https://supabase.com) and create a new project (pick a region close to buyers).
2. In **Project Settings → API**, copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (server only — never exposed to the browser)
3. Apply the schema:
   - **CLI:** `supabase link --project-ref <ref>` then `supabase db push`, or
   - **Dashboard:** open the SQL editor and run `supabase/migrations/0001_init.sql`.
4. In **Storage**, create buckets: `product-images`, `store-assets`, `review-photos`
   (private; access via signed URLs).
5. In **Authentication → Providers**, enable Email; set the site URL and redirect URLs
   to your Vercel domains.

## 2. Environment variables
Copy `.env.example` to `.env.local` for development and set the same keys in Vercel
(Production and Preview separately). Never commit real secrets.

| Variable | Scope | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | Anonymous key (RLS-protected) |
| `SUPABASE_SERVICE_ROLE_KEY` | server | Bypasses RLS — server code only |
| `RESEND_API_KEY` | server | Email |
| `EMAIL_FROM` | server | Verified sender |
| `APP_URL` | server | Canonical origin |
| `UPSTASH_REDIS_REST_URL` / `_TOKEN` | server | Optional rate limiting |

## 3. Vercel
1. Push the repo to GitHub.
2. Import it into Vercel; framework auto-detected as Next.js. Build command and output
   stay at Next.js defaults.
3. Add the environment variables above to **Production** and **Preview**.
4. Every branch/PR gets a **Preview deployment** (staging); `main` deploys to Production.
5. Confirm the Supabase redirect/site URLs include both the Preview and Production domains.

## 4. Git integration
- `main` → production, `develop` (or PRs) → preview/staging.
- Protect `main`; merge via PR. Automatic deploy on push.

## 5. Milestone-1 smoke checks
- App builds and the unbranded "Marketplace" shell loads over HTTPS.
- Supabase connection works from a server component (e.g. list categories).
- `0001_init.sql` applied; tables + RLS visible in the Supabase dashboard.
- Preview and Production environments both resolve with their own env vars.
