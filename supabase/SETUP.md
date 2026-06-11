# Supabase setup — OreDesk

Follow these once to turn on real persistence (auth, listings, enquiries, Deal Desk).
The app already runs on sample data without this; these steps switch it to live data.

## 1. Create the project
1. Go to https://supabase.com → **New project**.
2. Pick an org, name it `minemarket`, set a strong **database password** (save it).
3. Choose the region closest to your users (e.g. EU West / London for SA latency).
4. Wait for it to provision (~2 min).

## 2. Grab the keys
**Project Settings → API**, copy these three:
- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (secret — never expose client-side)

## 3. Apply the schema
**SQL Editor → New query**, then run the migrations **in order** (paste each file's
contents and Run):
1. `supabase/migrations/001_enums.sql`
2. `supabase/migrations/002_tables.sql`
3. `supabase/migrations/003_functions_triggers.sql`
4. `supabase/migrations/004_rls_policies.sql`

(You can paste all four into one query in that order if you prefer.)

## 4. Make login easy for testing
**Authentication → Sign In / Providers → Email**: turn **off** "Confirm email"
(so you can log in immediately without clicking an email link). You can re-enable later.

## 5. Create your account + make it admin
1. In the running app, go to **/auth/register** and sign up (any email/password;
   pick "Mineral Buyer" or "Mine Operator" — we'll promote it next).
   - The `on_auth_user_created` trigger auto-creates your `users_profile` row.
2. **SQL Editor**: open `supabase/seed_admin.sql`, change the email to yours, and run it.
   This sets `user_type = 'admin'`.

## 6. Hand the keys to Claude (or set them yourself)
Put the three values into `.env.local` (replace the placeholders):

```
NEXT_PUBLIC_SUPABASE_URL=https://<your-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
SUPABASE_SERVICE_ROLE_KEY=<service role key>
```

Then restart `npm run dev`. The data layer (`src/lib/data.ts`) auto-detects real keys
and switches from sample data to live Supabase.

## What works once live
- **Login / Register / Reset** (real auth).
- **/admin** + **/analytics** (visible only to your admin account).
- **Deal Desk** stage changes persist to `enquiries.deal_desk_status` (service-role action).
- **Browse / Mine detail / Market Pulse / Admin** read from the `mines` + `enquiries` tables.

### Notes
- The tables start **empty**, so Browse will show "0 mines" until you add listings
  (via `/submit-mine` once logged in as a seller/admin, or insert rows in the SQL editor).
  Want seed data? Ask Claude to generate an INSERT script from `src/lib/sample-data.ts`.
- **Enquiries require an authenticated buyer** to insert (RLS policy
  `enquiries_authenticated_insert`). Log in as a buyer to test sending an enquiry, or
  ask Claude to switch enquiry creation to a service-role insert if you want anonymous enquiries.
