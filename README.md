# Tolulopebuilds

Founder-led digital solutions studio website and private single-owner admin dashboard built with Next.js 16 (App Router), React 19, TypeScript (strict), Material UI (MUI), Custom CSS / CSS Modules, Motion, Zod, Drizzle ORM (`pg`), Supabase Postgres 16, Supabase Auth (`@supabase/ssr`), and Supabase Storage. No Tailwind CSS.

## Local Development

Managed with `pnpm`:

```bash
pnpm install
cp .env.example .env.local   # Fill in local/development values; never commit .env.local
pnpm db:migrate
pnpm dev                     # http://localhost:3000
```

Common commands:

- `pnpm exec tsc --noEmit` - TypeScript check
- `pnpm lint` - ESLint check
- `pnpm build` - Production build
- `pnpm start` - Run built production server
- `pnpm db:generate` - Generate Drizzle migrations from `lib/db/schema.ts`
- `pnpm db:migrate` - Apply migrations using `DIRECT_URL` or `DATABASE_URL`
- `pnpm db:bootstrap:admin` - Insert/reactivate the owner record in `admin_users`

## Architecture & Database Boundary

Supabase Postgres is used for:

- `enquiries` - submitted through `POST /api/contact` and managed in `/admin/enquiries`
- `projects` - published portfolio items on `/work` and `/work/[slug]`, managed in `/admin/projects` (images uploaded to Supabase Storage `project-media` bucket)
- `admin_users` and `audit_events` - owner allowlist and non-sensitive admin audit log
- `site_settings` - singleton (`id = 1`) studio contact details, social links, and default metadata managed in `/admin/settings`
- `prospects` - owner-selected business discovery pipeline, SSRF-safe website signals, outreach drafts, and enquiry conversions managed in `/admin/prospects`

All 7 `public` tables (`admin_users`, `audit_events`, `enquiries`, `projects`, `prospects`, `services`, `site_settings`) have **Row Level Security (RLS) enabled with zero `anon`/`authenticated` policies**, blocking direct browser access through Supabase's auto-exposed Data API while server-side Drizzle/`pg` connects using the database role.

Core service definitions remain static in `lib/config/services.ts`. Public studio contact details and default metadata read `site_settings` via Next.js 16 `cacheTag("site-settings")` (revalidated immediately on `/admin/settings` save) with automatic fallback to environment/static defaults so marketing pages remain fast and resilient even if Postgres is temporarily unreachable. Optional project previews inside `<Suspense>` fail closed to `null`. Legacy `services` table remains intact without destructive changes.

## Environments & Variables

Keep **Local**, **Preview**, and **Production** isolated with separate environment variables and separate Supabase projects so preview deployments never write to production data.

Copy variable names from `.env.example` (never prefix secrets with `NEXT_PUBLIC_`, never commit `.env*` other than `.env.example`):

| Variable | Exposure | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Server-only | Pooled Supabase Postgres connection string (Supavisor transaction pooler, `max: 5` pool) |
| `DIRECT_URL` | Server-only | Direct/session Supabase Postgres connection for `pnpm db:migrate` and `pg_dump` |
| `NEXT_PUBLIC_SUPABASE_URL` | Public (non-secret) | Supabase project API URL (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public (non-secret) | Modern publishable key (`sb_publishable_...`) |
| `SUPABASE_SECRET_KEY` | Server-only | Secret key (`sb_secret_...`) strictly for server-side Storage uploads and privileged owner tasks |
| `NEXT_PUBLIC_SITE_URL` | Public (non-secret) | Production origin (e.g. `https://yourdomain.com`). Enables canonical URLs, `sitemap.xml`, HSTS, strict CSRF origin matching, and password-reset redirects |
| `ADMIN_CONTACT_EMAIL` | Server-read | Optional fallback public studio contact email and owner alert recipient when unset in `/admin/settings` |
| `WHATSAPP_NUMBER` | Server-read | Optional fallback international phone number (`wa.me/...`) when unset in `/admin/settings` |
| `SOCIAL_LINKEDIN_URL`, `SOCIAL_X_URL`, `SOCIAL_GITHUB_URL`, `SOCIAL_INSTAGRAM_URL` | Server-read | Optional fallback `https://` social URLs when unset in `/admin/settings` |
| `RESEND_API_KEY` | Server-only | Optional Resend API key for non-blocking enquiry alerts and approved outreach emails (never prefix with `NEXT_PUBLIC_`) |
| `RESEND_FROM_EMAIL` | Server-only | Optional verified sender address for Resend (e.g. `Tolulopebuilds <notifications@yourdomain.com>`) |
| `GEMINI_API_KEY` | Server-only | Gemini API key for the public AI Solution Finder and `/admin/prospects` (`gemini-helium`, `store: false`, never prefix with `NEXT_PUBLIC_`) |

Note on `pg` SSL mode: connection strings with `?sslmode=require` trigger a `pg-connection-string` deprecation warning noting future `libpq` semantics. Explicitly using `?sslmode=verify-full` avoids unexpected downgrades in future `pg` majors.

## Supabase Availability, Auth & Storage

Project: `tolulopebuilds` (`tnktobofwactsrhkgyvv`, region `eu-west-1`):

- **Auth & Sessions:** Proxied through Next.js Route Handlers using `@supabase/ssr`. All session cookies enforce `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=604800`, and `Secure` in production. Every protected route and API validates identity via `supabase.auth.getUser()` and checks `admin_users` (`is_active = true`).
- **Storage (`project-media`):** Public-read bucket capped at 5 MB per file (`image/jpeg`, `image/png`, `image/webp`, `image/avif`), with zero public write/list policies. Uploads go exclusively through `POST /api/admin/projects/upload` (admin auth, CSRF check, MIME + magic-byte validation, UUID keys).
- **Free-tier pause behavior:** Supabase Free projects pause after 7 days of zero database activity. Static marketing pages stay instant; dynamic endpoints return friendly temporary-unavailable states (`503` on API routes) while paused. Resume the project in the Supabase Dashboard (or upgrade to Pro for always-on uptime).

## Migrations & Owner Allowlist Bootstrap

1. Ensure `DIRECT_URL` (or `DATABASE_URL`) points to the target Supabase database.
2. Apply versioned migrations non-destructively:
   ```bash
   pnpm db:migrate
   ```
3. Create the owner account in **Supabase Auth -> Users -> Add user** (email + password, auto-confirm enabled), copy its UUID, and run:
   ```bash
   ADMIN_AUTH_USER_ID=<supabase-user-uuid> ADMIN_EMAIL=<owner-email> ADMIN_DISPLAY_NAME="Tolulope" pnpm db:bootstrap:admin
   ```
   (On Windows PowerShell, set `$env:ADMIN_AUTH_USER_ID`, `$env:ADMIN_EMAIL`, and `$env:ADMIN_DISPLAY_NAME` for the current shell before running `pnpm db:bootstrap:admin`.)

No public endpoint can create or promote an admin user.

## Backups & Restore

- **Manual dump and restore verification** (always use `DIRECT_URL`, never print secrets or commit dump files):
  ```bash
  # Backup
  pg_dump --format=custom --no-owner --no-privileges --file="tolulopebuilds-backup.dump" "$DIRECT_URL"

  # Restore into an isolated empty database (never overwrite production blindly)
  pg_restore --clean --if-exists --no-owner --no-privileges --dbname="$RESTORE_TARGET_DIRECT_URL" "tolulopebuilds-backup.dump"
  ```
- Test restoring into a scratch database periodically and verify row counts for `admin_users`, `enquiries`, `projects`, and `audit_events`.

## Netlify Deployment Checklist

1. Connect the GitHub repository to Netlify using Next.js build settings (`pnpm build`).
2. Configure **isolated** environment variables for Production and Deploy Previews in Netlify site settings (never point Deploy Previews at production `DATABASE_URL` or `NEXT_PUBLIC_SUPABASE_URL`).
3. Set `NEXT_PUBLIC_SITE_URL` to the exact `https://` origin (initially the Netlify site URL, then your custom domain once connected).
4. In Supabase Dashboard -> **Authentication -> URL Configuration**, set **Site URL** and add `<NEXT_PUBLIC_SITE_URL>/api/auth/callback` (and `/admin/reset-password`) to **Redirect URLs**.
5. Confirm migrations are applied and the owner `admin_users` row is active.
6. Deploy over HTTPS and verify live:
   - Public routes and unknown-route `404`
   - Security headers and `Cache-Control: no-store` on `/api/admin/*` and `/api/auth/*`
   - `/robots.txt` disallows `/admin` and `/api/`; `/sitemap.xml` lists public routes and excludes `/admin*`; `/admin/login` emits `noindex`
   - Live `/contact` enquiry submission, owner sign-in/logout (`HttpOnly`, `Secure`, `SameSite=Lax`), Storage image upload in `/admin/projects`, and `/work` display
7. **Custom domain cutover:** Point DNS in Netlify, wait for HTTPS certificate provisioning, update `NEXT_PUBLIC_SITE_URL`, update Supabase Auth Redirect URLs, and redeploy.
