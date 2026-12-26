# Tolulopebuilds

Founder-led digital solutions studio website and private single-owner admin dashboard built with Next.js 16 (App Router), React 19, TypeScript (strict), Material UI (MUI), Custom CSS / CSS Modules, Motion, Zod, Drizzle ORM (`pg`), CloudHike Postgres 16, and CloudHike Auth. No Tailwind CSS.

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

CloudHike Postgres is used strictly for:

- `enquiries` - submitted through `POST /api/contact` and managed in `/admin/enquiries`
- `projects` - published portfolio items on `/work` and `/work/[slug]`, managed in `/admin/projects`
- `admin_users` and `audit_events` - owner allowlist and non-sensitive admin audit log

Public marketing routes (`/`, `/services`, `/services/[slug]`, `/solutions`, `/about`, `/contact`, `/privacy`, `/terms`) render statically from code/config and remain available even if Postgres is temporarily unreachable. (Optional project previews inside `<Suspense>` fail closed to `null`.) Legacy `services` and `site_settings` tables remain intact in the schema without destructive changes.

## Environments & Variables

Keep **Local**, **Preview**, and **Production** isolated with separate environment variables and separate databases so preview deployments never write to production data.

Copy variable names from `.env.example` (never prefix secrets with `NEXT_PUBLIC_`, never commit `.env*` other than `.env.example`):

| Variable | Exposure | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Server-only | Pooled CloudHike Postgres connection string (`PgBouncer`, `max: 5` pool) |
| `DIRECT_URL` | Server-only | Direct Postgres connection for `pnpm db:migrate` and `pg_dump` |
| `AUTH_URL` | Server-only (proxied) | CloudHike Auth API base URL |
| `AUTH_PUBLISHABLE_KEY` | Server-only (proxied) | Sent as `x-api-key` by server routes for sign-in, session, sign-out, reset |
| `AUTH_SECRET_KEY` | Server-only | Reserved for server-side CloudHike Auth admin operations |
| `NEXT_PUBLIC_SITE_URL` | Public (non-secret) | Production origin (e.g. `https://yourdomain.com`). Enables canonical URLs, `sitemap.xml`, HSTS, strict CSRF origin matching, and password-reset redirects |
| `ADMIN_CONTACT_EMAIL` | Server-read | Optional public studio contact email shown on footer/contact when set |
| `WHATSAPP_NUMBER` | Server-read | Optional international phone number (`wa.me/...`) omitted when unset |
| `SOCIAL_LINKEDIN_URL`, `SOCIAL_X_URL`, `SOCIAL_GITHUB_URL`, `SOCIAL_INSTAGRAM_URL` | Server-read | Optional `https://` social URLs; omitted when unset |

Note on `pg` SSL mode: CloudHike connection strings with `?sslmode=require` trigger a `pg-connection-string` deprecation warning noting future `libpq` semantics. Explicitly using `?sslmode=verify-full` avoids unexpected downgrades in future `pg` majors.

## CloudHike Availability & Auth Storage

Verified for project `tolulopebuilds` (`tolulopebuilds-xxn5nw`, production):

- **Auth storage mode:** Managed storage (no `auth` schema in Postgres; only `public` and `drizzle` schemas exist). Auth remains independent of Postgres sleep.
- **Postgres Free tier behavior:** Shared server (500 MB storage, 128 MB RAM, 30 direct / 200 pooled connections, 30s statement timeout). Idle databases **stop after 6 hours with no connections**.
  - Static marketing pages remain available while Postgres sleeps.
  - `/work`, `/work/[slug]`, `POST /api/contact`, and `/admin/*` return friendly temporary-unavailable states (`503` on API routes) while Postgres is asleep; no submissions report false success.
  - Wake Postgres from the CloudHike dashboard (**Wake** on the Postgres card) if needed. **Do not add fake keep-alive pings or cron jobs.**
  - For always-on production intake without 6-hour idle sleep, upgrade CloudHike Postgres to **Pro** (and move the database to its own container).

## Migrations & Owner Allowlist Bootstrap

1. Ensure `DIRECT_URL` (or `DATABASE_URL`) points to the target environment.
2. Apply versioned migrations non-destructively:
   ```bash
   pnpm db:migrate
   ```
3. Create the owner account in CloudHike Auth (dashboard or supported Auth flow), copy its Auth user ID, and run:
   ```bash
   ADMIN_AUTH_USER_ID=<auth-user-id> ADMIN_EMAIL=<owner-email> ADMIN_DISPLAY_NAME="Tolulope" pnpm db:bootstrap:admin
   ```
   (On Windows PowerShell, set `$env:ADMIN_AUTH_USER_ID`, `$env:ADMIN_EMAIL`, and `$env:ADMIN_DISPLAY_NAME` for the current shell before running `pnpm db:bootstrap:admin`.)

No public endpoint can create or promote an admin user.

## Backups & Restore

- **Automated CloudHike backups:** Nightly `pg_dump` runs at `02:00` for running databases (retained up to 3 days on Free, 15 days on Pro, 30 days on Scale). Download or trigger **Backup now** from the Postgres **Backups** tab. Restoring in CloudHike takes a safety backup first and swaps only after a full load succeeds.
- **Manual dump and restore verification** (always use `DIRECT_URL`, never print secrets or commit dump files):
  ```bash
  # Backup
  pg_dump --format=custom --no-owner --no-privileges --file="tolulopebuilds-backup.dump" "$DIRECT_URL"

  # Restore into an isolated empty database (never overwrite production blindly)
  pg_restore --clean --if-exists --no-owner --no-privileges --dbname="$RESTORE_TARGET_DIRECT_URL" "tolulopebuilds-backup.dump"
  ```
- Test restoring into a scratch/preview database periodically and verify row counts for `admin_users`, `enquiries`, `projects`, and `audit_events`.

## Netlify Deployment Checklist

1. Connect the GitHub repository to Netlify using Next.js build settings (`pnpm build`).
2. Configure **isolated** environment variables for Production and Deploy Previews in Netlify site settings (all variables from `.env.example`; never point Deploy Previews at production `DATABASE_URL`).
3. Set `NEXT_PUBLIC_SITE_URL` to the exact `https://` origin (initially the Netlify site URL, then your custom domain once connected).
4. In CloudHike Auth (**Providers** tab -> **Sites users can return to**), add every allowed origin (`https://<netlify-site>.netlify.app` and/or `https://<custom-domain>`) so password-reset links work safely.
5. Confirm `pnpm db:migrate` has run on the production database and the owner `admin_users` row is active.
6. Deploy over HTTPS and verify live:
   - Public routes (`/`, `/services`, `/services/[slug]`, `/solutions`, `/work`, `/about`, `/contact`, `/privacy`, `/terms`) and unknown-route `404`
   - Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, `Content-Security-Policy`, `Strict-Transport-Security` on HTTPS) and `Cache-Control: no-store` on `/api/admin/*` and `/api/auth/*`
   - `/robots.txt` disallows `/admin` and `/api/`; `/sitemap.xml` lists public routes and excludes `/admin*`; `/admin/login` emits `noindex`
   - Submit one real smoke-test enquiry on `/contact`, verify it arrives in `/admin/enquiries`, test owner login/logout (`HttpOnly`, `Secure`, `SameSite=Lax` cookie), then clean up the smoke-test enquiry if unwanted
7. **Custom domain cutover:** Point DNS in Netlify, wait for HTTPS certificate provisioning, update `NEXT_PUBLIC_SITE_URL` to the custom domain, add the custom domain to CloudHike Auth allowed return URLs, and redeploy so canonical URLs, `sitemap.xml`, `robots.txt`, HSTS, and CSRF origin checks match.
