# OreDesk — Project Context

B2B mining marketplace. SA-first. Connects mine operators (sellers) with buyers.

Stack: Next.js (App Router) + TypeScript + Tailwind + Supabase + shadcn/ui
> Note: scaffolded with Next.js 16 / React 19 (not 14). Tailwind pinned to v3 so
> `tailwind.config.ts` + `@tailwind` directives apply as written in the brief.

Layout: uses a `src/` directory. Import alias `@/*` → `./src/*`.

Colors: Navy #1A2E4A | Gold #C49A1A | Card-bg #F5F8FC | Charcoal #1C1C1E

Pricing: ZAR via PayFast for SA operators. USD via Stripe for international buyers.

Key features: Browse Mines, Mine Detail, Submit Mine, Tender Board, Market Pulse,
Admin Panel, Deal Desk, Deal Rooms, OreBot (Claude API), Commodity Alerts.

DB: Supabase Postgres. Migrations live in `supabase/migrations/`
(001_enums, 002_tables, 003_functions_triggers, 004_rls_policies) — already created.

## Key paths
- `src/lib/supabase/{client,server,middleware}.ts` — Supabase clients (browser/server/admin + session refresh)
- `src/lib/supabase/types.ts` — generated `Database` type + row interfaces (source of truth)
- `src/lib/types.ts` — re-exports domain interfaces (Mine, Enquiry, …) + adds MarketIntelligence
- `src/lib/utils.ts` — cn(), formatters, scoring helpers (intl readiness, listing strength, indicative value)
- `src/middleware.ts` → `src/lib/supabase/middleware.ts` — auth + role-based route protection
- `src/components/layout/{Navbar,Footer}.tsx` — global chrome (rendered in `src/app/layout.tsx`)

## Env
Copy `.env.local.example` → `.env.local`. Vars: NEXT_PUBLIC_SUPABASE_URL,
NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY,
RESEND_*, STRIPE_*, PAYFAST_* (see file for the full list).

## Dev environment note
Node.js is installed portably at `%LOCALAPPDATA%\nodejs-portable\node-v24.16.0-win-x64`
and added to the user PATH (no admin install was possible). Use `npm run dev` / `npm run build`.
