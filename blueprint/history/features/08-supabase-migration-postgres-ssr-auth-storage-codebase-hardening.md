# Feature: Supabase Migration (Postgres, SSR Auth & Storage) + Codebase Hardening

**From build-plan:** feature 8
**Build attempt:** 1
**Branch:** feature/supabase-migration-postgres-ssr-auth-storage-codebase-hardening
**Status:** verified

## Goal

Close open audit and supply-chain items (`pnpm@12.31.0`, `F-01`, `F-02`, `F-03`), migrate the Tolulopebuilds backend from CloudHike to a dedicated Supabase project (`tolulopebuilds` in the `Tolulope Builds` organization, `eu-west-1`) covering Postgres 16 (via existing Drizzle ORM + `pg` pool), HTTP-only SSR Auth (`@supabase/ssr` + `admin_users` allowlist), and Storage (`project-media` bucket), and add validated direct cover and gallery image uploads in `/admin/projects` while keeping pasted URLs working.

## Design reference

- `blueprint/reference/design-system.png` - canonical light-first tokens (`#FFFFFF`, `#F7F6FB`, `#17152B`, `#6554D9`), typography, borders, form controls, dialogs, and state views reused for the image upload controls inside `ProjectFormModal.tsx` and the drawer focus-trap updates in `AdminShell.tsx` / `MobileNav.tsx`.
- No new screen layout is introduced; existing `/admin/login`, `/admin/reset-password`, and `/admin/projects` visual patterns are preserved.

## Requirements

Recorded owner decisions from `blueprint/context/decisions.md`:

- [1-7] Compulsory design references: Every page and interface build must use reference images stored in `blueprint/reference/`. If a reference image for a target page or screen is missing from `blueprint/reference/`, stop and request it from the owner before building UI from prose alone.
- [1-7] Compulsory reusable components: Build shared reusable layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages for visual and functional consistency. Avoid one-off duplicated page UI.
- [1-7] Production-only content and data (no placeholders, no mockup data): Never ship placeholder copy (lorem ipsum, TBD markers, or stub legal pages) and never use mockup, fake, or dummy datasets (no invented concept/demo project fixtures or fake enquiries). All pages must use complete production studio copy and live queries with honest empty states when zero records exist.
- [1-7] Styling stack: Follow `TOLULOPEBUILDS_WEBSITE_GUIDE.md` strictly - do not use Tailwind CSS. Remove the scaffolded Tailwind v4 packages and config in Feature 1 and use Material UI (MUI) primitives with Custom CSS / CSS Modules and centralized theme tokens.
- [8-13] Supabase project: Create a new Supabase project named `tolulopebuilds` in the `edtech` organization (`pnilzynkqufuzijdxesq`, region: `eu-west-1`) via Supabase MCP for now.
- [8] CloudHike data cutover: Start clean on Supabase Postgres and re-bootstrap only the owner account in Supabase Auth and `admin_users` (no test data carried over).

Applicable verbatim requirements from `TOLULOPEBUILDS_WEBSITE_GUIDE.md` (with approved Milestone 5 plan overriding the older provider name from CloudHike to Supabase and enabling admin-only project image uploads):

- Cookie settings:
  - `httpOnly: true`
  - `secure: true` in production
  - `sameSite: "lax"` or stricter where compatible
  - `path: "/"`
  - A deliberate expiry/max-age based on the session policy.
- The token must not be stored in `localStorage`, `sessionStorage`, or a JavaScript-readable cookie.
- Never log passwords, tokens, cookies, or secret keys.
- No public sign-up page.
- No public admin registration.
- No admin credentials hardcoded in source code.
- Admin access must be granted explicitly.
- An authenticated user is not automatically an administrator.
- Keep `.env.local` out of Git.
- Add `.env*` to `.gitignore`, while retaining safe example files such as `.env.example`.
- Never print secrets in terminal output, logs, screenshots, AI chat, or documentation.
- Never prefix secret variables with `NEXT_PUBLIC_`.
- Use parameterised SQL / ORM queries.
- Use database migrations for schema changes.
- Do not run destructive schema operations against production.
- Avoid open redirects in authentication callbacks and password reset.
- Use CSRF protection/origin checks for cookie-authenticated state-changing requests.
- Do not rely only on middleware for authorisation.
- Do not expose admin notes or private enquiry fields in public responses.
- Every data-driven interface must include:
  - Loading state.
  - Empty state.
  - Error state.
  - Success state.
  - Disabled state where appropriate.

## In scope

- **Supply-chain & open audit hardening (`F-01`, `F-02`, `F-03`):**
  - Bump `packageManager` in `package.json` from `pnpm@12.8.1` to `pnpm@12.31.0` (resolving `GHSA-jg5c-8mvg-5wph`, patched in `>=12.10.0`), verify `pnpm-workspace.yaml` keeps `esbuild: true` for Netlify.
  - Fix **`F-01`** in `components/admin/ProjectFormModal.tsx`: add a `catch` block in `loadDetail()` that ignores aborted requests (`controller.signal.aborted`) and surfaces a concise fallback message on non-aborted errors.
  - Fix **`F-02`** in `components/admin/AdminShell.tsx` and `components/navigation/MobileNav.tsx`: extract one small shared focus-trap helper (`components/navigation/useDialogFocusTrap.ts` or similar) handling initial focus, `Tab`/`Shift+Tab` cycling inside `role="dialog"` `aria-modal="true"`, `Escape` close, and focus restoration to the trigger button on close.
  - Fix **`F-03`** in `app/api/contact/route.ts`: remove duplicate local `PayloadTooLargeError` and `readUtf8BodyWithLimit` definitions and import both from `@/lib/security/body`.
- **Supabase project provisioning via MCP & Postgres migration:**
  - Create new Supabase project `tolulopebuilds` in org `Tolulope Builds` (resolve its `organization_id` via `supabase_mcp` `list_organizations`), region `eu-west-1` via `supabase_mcp` `create_project`, wait until `ACTIVE_HEALTHY`, inspect URL and publishable keys via `get_project_url` / `get_publishable_keys`.
  - Run existing Drizzle migration (`drizzle/migrations/0000_pale_morlun.sql`) cleanly against Supabase Postgres (direct/session connection via `DIRECT_URL`), keeping all 6 tables (`enquiries`, `admin_users`, `projects`, `services`, `site_settings`, `audit_events`) intact.
  - Add a new Drizzle migration (or versioned SQL migration) enabling **Row Level Security (`ENABLE ROW LEVEL SECURITY`)** on all 6 `public` tables with zero `anon`/`authenticated` policies (locking down Supabase's auto-exposed Data API while server-side Drizzle/`pg` connects via the database role; zero `SECURITY DEFINER` functions).
  - Run `supabase_mcp` `get_advisors` (security + performance) after schema setup and confirm zero unexpected critical/warning exposures.
  - Update `lib/db/index.ts`, `lib/db/errors.ts` (if Supabase/Supavisor adds any transient error code), `lib/db/bootstrap-admin.mjs`, and `.env.example` / `README.md` for Supabase Postgres connection strings (`DATABASE_URL` pooled transaction mode + `DIRECT_URL` direct/session mode) and `sslmode=verify-full` notes. Note: `lib/db/index.ts` keeps singleton `pg.Pool` (`max: 5`) and sets `prepare: false` compatibility note if using transaction pooler (using standard `pg` unnamed statements works cleanly with Supavisor transaction mode).
- **Supabase Auth migration (`@supabase/supabase-js@2.121.0`, `@supabase/ssr@0.12.7`):**
  - Replace `lib/auth/cloudhike.ts` with `lib/auth/supabase.ts` using `@supabase/ssr` `createServerClient` configured strictly for server-side Route Handlers and Server Components, storing Supabase Auth session cookies with `httpOnly: true`, `secure: process.env.NODE_ENV === "production"`, `sameSite: "lax"`, `path: "/"`, and deliberate `maxAge`. Zero auth tokens ever written to `localStorage`, `sessionStorage`, or JS-readable cookies.
  - Update `lib/auth/session.ts` to verify callers server-side using `supabase.auth.getUser()` (authoritative Auth server check, never trusting unvalidated `getSession().user` or `user_metadata`), then verify the active `admin_users` allowlist row (`auth_user_id = user.id AND is_active = true`). Handle revoked/invalid sessions (`401`), non-allowlisted/inactive users (`403`), and Auth/DB outages (`503`).
  - Update `app/api/auth/login/route.ts`, `app/api/auth/logout/route.ts`, `app/api/auth/session/route.ts`, `app/api/auth/request-password-reset/route.ts`, `app/api/auth/reset-password/route.ts`, and add `app/api/auth/callback/route.ts` if needed for Supabase PKCE recovery code exchange (`exchangeCodeForSession` / `verifyOtp` with strict same-origin `next` validation restricted to `/admin/reset-password` or `/admin`). Update `components/admin/ResetPasswordForm.tsx` and `app/admin/reset-password/page.tsx` cleanly so Supabase recovery links (`code` or `token_hash` + `type=recovery`) work seamlessly without putting tokens in `localStorage`.
  - Remove `lib/auth/cloudhike.ts` and CloudHike-specific text references in `components/admin/*`, `components/sections/SelectedWorkSection.tsx`, `app/admin/(protected)/**`, and `lib/db/index.ts`.
  - Bootstrap the owner account in Supabase Auth (clean start; no CloudHike test rows copied) and insert the owner's active `admin_users` row via `pnpm db:bootstrap:admin`.
- **Supabase Storage (`project-media`) & direct uploads in `/admin/projects`:**
  - Create public-read bucket `project-media` in Supabase Storage (`public: true`, `file_size_limit: 5242880` = 5 MB, `allowed_mime_types: ['image/jpeg', 'image/png', 'image/webp', 'image/avif']`) with zero public `INSERT`/`UPDATE`/`DELETE`/`LIST` policies on `storage.objects` (all uploads go exclusively through our authenticated server route using the server-only secret key).
  - Add `POST /api/admin/projects/upload` (`assertSameOrigin` CSRF check, `requireAdminApiSession()`, `Cache-Control: no-store`, `multipart/form-data` limit <= 5 MB + overhead, explicit MIME allowlist + magic-byte header validation for JPEG/PNG/WebP/AVIF, generated UUID path `projects/<uuid>.<ext>`, upload via server-only Supabase admin client, returning `{ success: true, url: "<publicUrl>", path }`). Reject SVGs, HTML, executables, oversized files (`413`), and spoofed MIME types (`400`).
  - Update `components/admin/ProjectFormModal.tsx` to add accessible upload controls for both **Cover image** (single upload populating `coverImageUrl` + preview) and **Gallery images** (upload appending to `galleryText` / list), with clear uploading, disabled, error, and success states while keeping manual HTTPS / `/images/...` URL editing intact.
  - Update `next.config.ts` `images.remotePatterns` to allow `https://<supabase-project-ref>.supabase.co/storage/v1/object/public/project-media/**` (derived safely from `NEXT_PUBLIC_SUPABASE_URL` or `SUPABASE_URL`, never wildcarding arbitrary hosts) so uploaded images render cleanly through `next/image`.
- **Updated `.env.example`, `README.md`, and live verification:**
  - Update `.env.example` with Supabase variables (`DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, keeping CloudHike variables removed), plus `NEXT_PUBLIC_SITE_URL`, `ADMIN_CONTACT_EMAIL`, `WHATSAPP_NUMBER`, and `SOCIAL_*`. Note: keep `DATABASE_URL`, `DIRECT_URL`, and `SUPABASE_SECRET_KEY` strictly server-only.
  - Update `README.md` to reflect Supabase Postgres/Auth/Storage setup, RLS defense-in-depth, Storage bucket policy, owner bootstrap, 7-day free-tier pause note, and Netlify env var table.

## Out of scope

- `/admin/settings` and `site_settings` caching/Revalidation or Resend email integration (Feature 9).
- Top navigation changes (`Home`, `AI Solutions`), domain imagery swap, "Practical AI" homepage showcase, and expanded scroll animations (Feature 10).
- Gemini SDK integration (`@google/genai`), public `AiSolutionFinder` (Feature 11), or `/admin/prospects` (Feature 12).
- `prospects` table migration (Feature 12).
- External Netlify production deployment and custom domain cutover (Feature 13).
- Copying any existing rows from CloudHike Postgres (per recorded owner decision `[8] CloudHike data cutover`).
- Dropping legacy `services` or `site_settings` tables.

## Build loop

- `workflow.stepReview` is `feature` and `workflow.checkpointCommits` is `disabled` in `blueprint/config.json`.
- Build Steps 1 through 5 sequentially on `feature/supabase-migration-postgres-ssr-auth-storage-codebase-hardening`, verifying each step's `Done when` before moving to the next, then present one complete review packet.
- Never commit, merge, push, or deploy automatically without explicit owner authorization.

## Build steps

- [x] **Step 1 - Upgrade `pnpm`, fix open audit findings (`F-01`, `F-02`, `F-03`), and clean duplicate helpers**
  - Bump `packageManager` in `package.json` to `pnpm@12.31.0`, keep `esbuild: true` in `pnpm-workspace.yaml`, and run `pnpm audit --prod`.
  - Fix `F-01` in `components/admin/ProjectFormModal.tsx` (`catch` block ignoring abort and showing a concise audit-load error state without unhandled rejections).
  - Fix `F-02` by adding a shared dialog focus-trap hook (`components/navigation/useDialogFocusTrap.ts`) and wiring it into both `components/admin/AdminShell.tsx` and `components/navigation/MobileNav.tsx` (initial focus, `Tab`/`Shift+Tab` cycle, `Escape` close, and trigger focus return).
  - Fix `F-03` in `app/api/contact/route.ts` by importing `PayloadTooLargeError` and `readUtf8BodyWithLimit` from `@/lib/security/body` instead of local duplicates.
  - Mark `F-01`, `F-02`, and `F-03` as `fixed` in `blueprint/context/findings.md` (never `closed`; `/audit` closes them).
  - **Done when:** `pnpm audit --prod` reports zero critical `pnpm` advisories; `pnpm exec tsc --noEmit` and `pnpm lint` pass; `app/api/contact/route.ts` imports `@/lib/security/body` with zero duplicate reader code; `ProjectFormModal.tsx` catches aborted/failed audit fetches; both `AdminShell` and `MobileNav` trap `Tab`/`Shift+Tab` and restore focus to their trigger buttons; and `F-01`, `F-02`, `F-03` are marked `fixed` in `blueprint/context/findings.md`.

- [x] **Step 2 - Provision Supabase project `tolulopebuilds` via MCP, migrate schema, enable RLS, and create `project-media` Storage bucket**
  - Call `supabase_mcp` `create_project` with `name: "tolulopebuilds"`, `organization_id: "pnilzynkqufuzijdxesq"` (`edtech`), and `region: "eu-west-1"`. Poll `get_project` until `ACTIVE_HEALTHY` (do not touch any other project).
  - Retrieve project URL (`get_project_url`) and publishable keys (`get_publishable_keys`). Ask the owner to update `.env.local` with the Supabase Postgres password/connection strings (`DATABASE_URL`, `DIRECT_URL`) and `SUPABASE_SECRET_KEY` (never printing any secret values in chat or logs), or confirm connection string configuration securely without displaying secrets.
  - Apply `drizzle/migrations/0000_pale_morlun.sql` via `pnpm db:migrate`, add a new Drizzle/SQL migration enabling RLS (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`) on all 6 `public` tables (`enquiries`, `admin_users`, `projects`, `services`, `site_settings`, `audit_events`) with zero `anon`/`authenticated` policies, and create the `project-media` Storage bucket (`public: true`, 5 MB limit, `image/jpeg`, `image/png`, `image/webp`, `image/avif`, zero public write/list policies).
  - Run `supabase_mcp` `list_tables` and `get_advisors` (`security` and `performance`) and fix any unexpected security issue (e.g., exposed table without RLS).
  - **Done when:** Supabase project `tolulopebuilds` is `ACTIVE_HEALTHY`; all 6 tables exist in `public` with RLS enabled and zero public policies; `project-media` bucket exists as public-read with 5 MB + image MIME restrictions and no anonymous write/list policies; `supabase_mcp` `get_advisors` reports zero unexpected critical security issues; and `lib/db/index.ts`, `lib/db/errors.ts`, and `lib/db/bootstrap-admin.mjs` connect cleanly to Supabase Postgres.

- [x] **Step 3 - Migrate authentication from CloudHike Auth to Supabase Auth (`@supabase/ssr` + HTTP-only cookies + `admin_users` allowlist)**
  - Install pinned `@supabase/supabase-js@2.121.0` and `@supabase/ssr@0.12.7` via `pnpm add`.
  - Create `lib/auth/supabase.ts` providing:
    - `createSupabaseServerClient()` wrapping `@supabase/ssr` `createServerClient` using `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` with cookie options enforcing `httpOnly: true`, `secure: process.env.NODE_ENV === "production"`, `sameSite: "lax"`, `path: "/"`, and `maxAge` (7 days).
    - `createSupabaseAdminClient()` using server-only `SUPABASE_SECRET_KEY` (`autoRefreshToken: false`, `persistSession: false`) strictly for server-side Storage uploads and optional owner verification/bootstrap (guarded with `typeof window !== "undefined"` throw).
  - Update `lib/auth/session.ts` to validate sessions with `supabase.auth.getUser()` (authoritative server check; never `getSession().user` or `user_metadata`), then match `admin_users` (`auth_user_id = user.id AND is_active = true`). Remove `lib/auth/cloudhike.ts` and `lib/auth/cookie.ts` once unused (or keep `cookie.ts` if shared cookie options helper stays useful).
  - Update `app/api/auth/login/route.ts` (rate limit, `assertSameOrigin`, `413` body limit, `signInWithPassword`, immediate `signOut()` + `403` when user is not an active `admin_users` row, zero token in JSON response), `app/api/auth/logout/route.ts` (`assertSameOrigin`, Supabase `signOut()`, clear all Supabase auth cookies), `app/api/auth/session/route.ts`, `app/api/auth/request-password-reset/route.ts` (safe `resolveTrustedOrigin` redirect to `/admin/reset-password`, generic anti-enumeration response), `app/api/auth/reset-password/route.ts`, and `app/api/auth/callback/route.ts` (strict relative-path allowlist for recovery redirects) plus `components/admin/ResetPasswordForm.tsx` and `app/admin/reset-password/page.tsx`.
  - Replace leftover CloudHike copy in `app/admin/(protected)/**`, `components/admin/EnquiriesWorkspace.tsx`, `components/admin/ProjectsWorkspace.tsx`, `components/sections/SelectedWorkSection.tsx`, and `lib/db/index.ts` with Supabase / neutral wording.
  - **Done when:** Zero imports or references to `cloudhike`, `AUTH_URL`, `AUTH_PUBLISHABLE_KEY`, or `AUTH_SECRET_KEY` remain in `app/`, `components/`, or `lib/`; `pnpm exec tsc --noEmit` and `pnpm lint` pass; the owner account exists in Supabase Auth + active `admin_users`; valid login sets only `HttpOnly`, `SameSite=Lax`, `Path=/` (`Secure` in prod) cookies with zero token in response JSON or browser storage; invalid login returns `401`; non-allowlisted / inactive admin returns `403` and clears session; logout revokes session so old cookies fail with `401`; and password-reset callback blocks open redirects.

- [x] **Step 4 - Add validated Supabase Storage upload API and `/admin/projects` upload controls**
  - Create `app/api/admin/projects/upload/route.ts` (`POST`, `assertSameOrigin`, `requireAdminApiSession()`, `Cache-Control: no-store`):
    - Reject oversized payloads (`413`, max 5 MB file / 6 MB multipart envelope).
    - Allow only `image/jpeg`, `image/png`, `image/webp`, and `image/avif` **and** verify file magic bytes (`FF D8 FF`, `89 50 4E 47`, `RIFF....WEBP`, `ftypavif`/`ftypavis`) so renamed SVGs/HTML/executables fail with `400`.
    - Generate safe object path `projects/${crypto.randomUUID()}.${ext}` and upload to `project-media` via `createSupabaseAdminClient()`, returning `{ success: true, url, path }`. Never trust client filenames or expose `SUPABASE_SECRET_KEY`.
  - Update `components/admin/ProjectFormModal.tsx` (and its CSS module using design tokens) to add reusable upload controls for **Cover image** (single upload + thumbnail preview + remove/replace) and **Gallery images** (upload appending to the gallery list), keeping URL text inputs editable, showing clear uploading/disabled/error/success feedback, and supporting `Escape` / focus handling.
  - Update `next.config.ts` `images.remotePatterns` to allow only the configured Supabase project Storage public path (`hostname: new URL(supabaseUrl).hostname`, `pathname: "/storage/v1/object/public/project-media/**"`) so uploaded images render safely with `next/image`.
  - **Done when:** Authenticated admin upload of a valid PNG/JPEG/WebP/AVIF persists to `project-media` and populates `coverImageUrl` or `gallery` (rendering cleanly on `/work` and `/work/[slug]` when published); unauthenticated upload returns `401`; cross-origin upload returns `403`; SVG/fake-MIME upload returns `400`; >5 MB upload returns `413`; and `ProjectFormModal` shows loading, disabled, error, and success states clearly.

- [x] **Step 5 - Update env templates, runbook, and execute end-to-end Supabase verification & cleanup**
  - Update `.env.example` (remove CloudHike vars, document `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`, `ADMIN_CONTACT_EMAIL`, `WHATSAPP_NUMBER`, `SOCIAL_*`) and `README.md` (Supabase Postgres/Auth/Storage setup, RLS note, `pnpm db:migrate`, owner bootstrap on Supabase, backup/restore via `DIRECT_URL`, 7-day Free-tier pause behavior, and Netlify env var checklist).
  - Run `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, and `pnpm audit --prod`.
  - Scan Git tracked files and `.next/static/` bundles to confirm zero occurrences of `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_SECRET_KEY`, or credential values.
  - Run end-to-end HTTP verification against `pnpm start`: security headers + `Cache-Control: no-store`, signed-out/invalid/inactive-admin denials, CSRF `403`, `POST /api/contact` persistence on Supabase Postgres, enquiries search/filter/status/notes/archive/audit, Storage upload + draft/published `/work` gating + `next/image` rendering, logout session revocation, and DB-outage `503` resilience (static marketing routes stay `200`).
  - Delete all temporary QA database rows, QA `audit_events`, and QA uploaded Storage objects so Supabase starts completely clean (zero dummy enquiries or projects; only the active owner `admin_users` row).
  - **Done when:** `tsc`, `lint`, `build`, and `pnpm audit --prod` pass; bundle and Git scans report zero secret leaks; all end-to-end Supabase Postgres/Auth/Storage/outage checks pass; `supabase_mcp` `get_advisors` stays clean; and zero temporary QA rows or uploaded test files remain in Supabase.

## Files / areas

- `package.json` & `pnpm-workspace.yaml` - bump `pnpm@12.31.0`, add pinned `@supabase/supabase-js@2.121.0` and `@supabase/ssr@0.12.7`, keep `esbuild: true`.
- `components/navigation/useDialogFocusTrap.ts`, `components/navigation/MobileNav.tsx`, `components/admin/AdminShell.tsx` - shared `Tab`/`Shift+Tab` focus trap and focus return (`F-02`).
- `app/api/contact/route.ts` - reuse `@/lib/security/body` (`F-03`).
- `lib/db/index.ts`, `lib/db/errors.ts`, `lib/db/bootstrap-admin.mjs`, `drizzle/migrations/*` - Supabase Postgres connection, RLS migration on all 6 tables, and owner allowlist bootstrap.
- `lib/auth/supabase.ts` (replaces `lib/auth/cloudhike.ts`), `lib/auth/session.ts`, `lib/auth/cookie.ts` - server-side `@supabase/ssr` HTTP-only cookie auth and `admin_users` allowlist guard.
- `app/api/auth/*` (including `callback/route.ts`), `app/admin/reset-password/page.tsx`, `components/admin/ResetPasswordForm.tsx` - login, logout, session, and password-reset recovery routes.
- `app/api/admin/projects/upload/route.ts`, `components/admin/ProjectFormModal.tsx`, `components/admin/ProjectFormModal.module.css`, `next.config.ts` - validated Storage uploads (`project-media`), `F-01` abort/error catch, and scoped `images.remotePatterns`.
- `components/admin/EnquiriesWorkspace.tsx`, `components/admin/ProjectsWorkspace.tsx`, `components/sections/SelectedWorkSection.tsx`, `app/admin/(protected)/**` - remove stale CloudHike references.
- `.env.example` & `README.md` - Supabase env vars and operations documentation.

## Data / contracts

- **Supabase Environment Variables:**
  - `DATABASE_URL` (server-only, pooled Postgres connection string)
  - `DIRECT_URL` (server-only, direct/session Postgres connection string for migrations and `pg_dump`)
  - `NEXT_PUBLIC_SUPABASE_URL` (public non-secret project URL)
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (public non-secret `sb_publishable_...` key)
  - `SUPABASE_SECRET_KEY` (server-only `sb_secret_...` key; never `NEXT_PUBLIC_`)
- **Database Security (RLS):**
  - Every table in `public` (`enquiries`, `admin_users`, `projects`, `services`, `site_settings`, `audit_events`) has `ROW LEVEL SECURITY` enabled with zero `anon`/`authenticated` policies so the auto-exposed Supabase Data API denies all direct browser access. Server-side Drizzle queries continue connecting over `pg`.
- **Auth & Session Cookie Contract:**
  - All Supabase auth cookies set by `@supabase/ssr` enforce `httpOnly: true`, `secure: process.env.NODE_ENV === "production"`, `sameSite: "lax"`, `path: "/"`, `maxAge: 604800`.
  - Every admin page/API verifies identity with `supabase.auth.getUser()` (authoritative server lookup) and checks `admin_users` (`auth_user_id = user.id AND is_active = true`). Never reads `user_metadata` for authorization or stores tokens in `localStorage`/`sessionStorage`.
  - Password reset / auth callback validates redirect paths strictly against an internal relative allowlist (`/admin/reset-password`, `/admin`).
- **Storage Upload Contract (`POST /api/admin/projects/upload`):**
  - Auth: `assertSameOrigin(request)` (`403`), `requireAdminApiSession()` (`401`/`403`/`503`).
  - Input: `multipart/form-data` with field `file`, max file size `5,242,880` bytes (5 MB), allowed MIME + matching magic bytes for `image/jpeg` (`.jpg`), `image/png` (`.png`), `image/webp` (`.webp`), `image/avif` (`.avif`).
  - Output: `{ success: true, url: string, path: string }` (`201`, `Cache-Control: no-store`); errors: `400` (missing/invalid/spoofed file), `413` (oversized), `401`/`403` (auth/CSRF), `503` (Storage unavailable).
  - Object key: `projects/${crypto.randomUUID()}.${ext}` in public-read bucket `project-media` (no `upsert` collisions, no user-controlled paths).
- **Safe Error & Redaction Rules:**
  - Never log or expose `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_SECRET_KEY`, passwords, session tokens, or raw SQL errors. Keep `Cache-Control: no-store` on `/api/admin/*` and `/api/auth/*`.

## Testing

- No `test`, `Browser tests`, or `Verify` command is configured in `AGENTS.md` (`verification.logicTests: "when-configured"`, `verification.uiEvidence: "when-available"`). Do not install a new test runner during this feature.
- Automated checks: `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, and `pnpm audit --prod`.
- Runtime/database/security verification: `supabase_mcp` `list_tables` and `get_advisors`, Git + `.next/static/` secret scan, HTTP checks against `pnpm start` covering auth/cookie/allowlist/CSRF/upload validation/outage `503`/logout revocation, and full cleanup of QA rows/files afterward.

## Notes for the AI

- Verify any Supabase SSR or Storage API signature against `supabase_mcp` `search_docs` before coding rather than relying on memory.
- Remember Next.js 16.5.3 `cacheComponents: true` and `partialPrefetching: true` rules; wrap request-scoped cookie/session reads cleanly inside `<Suspense>` on pages where required.
- Never print `.env.local` values or Supabase secret keys in chat, terminal logs, or commits. Ask the user to paste the Postgres DB password / `DATABASE_URL` / `DIRECT_URL` / `SUPABASE_SECRET_KEY` directly into `.env.local` (or confirm once populated) without echoing them back.
- Never modify or connect to any unrelated Supabase organization or project.
- Mark `F-01`, `F-02`, and `F-03` as `fixed` (not `closed`) in `blueprint/context/findings.md` once repaired and checked.
- Zero Tailwind CSS, zero raw hex colors outside `theme/tokens.css` and `theme/theme.ts`, and zero em dashes in docs/comments/UI copy.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":27910,"specSha256":"643b9edd0ca02d08dd49d3c0082e3ead4df6c1bbf051cd429418f0ad9945bbe0","branch":"refs/heads/feature/supabase-migration-postgres-ssr-auth-storage-codebase-hardening","head":"6e9329b39c73fe233e0280d9dc8b1e5cdb55848b","baseRef":"refs/heads/main","baseCommit":"720d8ad71d36ea9bdb490d133dbdd125eeea1e0b","sourceTree":"c56145d6c48170e06516ee2a7989334a7dce5e48","landing":"local-merge","absentOptional":[]} -->

## Findings

### 8/F-01 [P2] closed - Unhandled promise rejection in ProjectFormModal audit-history fetch

**File:** components/admin/ProjectFormModal.tsx:176-195
**Found:** 2026-12-25 by /audit (scope: current; lens: quality)
**Why it matters:** `loadDetail()` uses `try ... finally` without a `catch` block and is invoked with `void loadDetail()`. Closing the edit modal while the `/api/admin/projects/[id]` fetch is still in flight triggers `controller.abort()`, rejecting `fetch()` with `AbortError` as an unhandled promise rejection. A transient network error also surfaces as an unhandled rejection rather than a handled fallback.
**Suggested fix:** Add a `catch` block in `loadDetail()` that returns silently when `controller.signal.aborted` is true and handles non-aborted failures gracefully (matching `ProjectsWorkspace.tsx`), optionally surfacing a brief fallback message when audit history cannot be loaded.
**Resolution:** Added `catch` and `auditError` state in `components/admin/ProjectFormModal.tsx` `loadDetail()`, returning silently when aborted and showing a concise status message on non-aborted errors. Closed 2026-12-26 by independent Phase B review after confirming `components/admin/ProjectFormModal.tsx:250-275` ignores aborted requests, catches non-aborted errors, guards `setLoadingAudit(false)` with `!controller.signal.aborted`, and renders `auditError` with `role="status"`.

### 8/F-02 [P2] closed - Mobile navigation drawers lack Tab focus trapping

**File:** components/admin/AdminShell.tsx:179-203
**Found:** 2026-12-26 by /audit (scope: current; lens: quality)
**Why it matters:** The mobile admin drawer renders with `role="dialog"` and `aria-modal="true"`, moves initial focus to the close button, handles `Escape`, and restores focus to the menu button on close, but does not trap `Tab` or `Shift+Tab` inside the drawer. Keyboard users can tab into obscured page content behind the backdrop while body scroll is locked. (`components/navigation/MobileNav.tsx:118-167` has the same missing focus trap and also lacks focus return to its trigger button.)
**Suggested fix:** Extract a small shared focus-trap handler (or use MUI `Drawer`/`Dialog` focus management) so `Tab`/`Shift+Tab` cycles within focusable controls inside `AdminShell` and `MobileNav` while open, and return focus to the menu trigger when `MobileNav` closes.
**Resolution:** Extracted shared `components/navigation/useDialogFocusTrap.ts` handling initial focus, `Tab`/`Shift+Tab` focus cycling, `Escape` close, and trigger focus return, wired into both `components/admin/AdminShell.tsx` and `components/navigation/MobileNav.tsx` (with `triggerRef` passed from `SiteHeader.tsx`). Closed 2026-12-26 by independent Phase B review after inspecting `useDialogFocusTrap.ts`, `AdminShell.tsx`, `MobileNav.tsx`, and `SiteHeader.tsx`.

### 8/F-03 [P3] closed - Duplicate request-body size reader in contact API route

**File:** app/api/contact/route.ts:23-71
**Found:** 2026-12-26 by /audit (scope: current; lens: quality)
**Why it matters:** `app/api/contact/route.ts` re-implements `PayloadTooLargeError` and `readUtf8BodyWithLimit` locally, whereas `app/api/auth/*` and `app/api/admin/*` reuse the shared helper in `lib/security/body.ts`. Duplicate streaming body-limit logic risks drifting if limits or error handling change later.
**Suggested fix:** Delete the local `PayloadTooLargeError` and `readUtf8BodyWithLimit` declarations in `app/api/contact/route.ts` and import them from `@/lib/security/body`. No current requirement would be lost.
**Resolution:** Removed local `PayloadTooLargeError` and `readUtf8BodyWithLimit` from `app/api/contact/route.ts` and imported both from `@/lib/security/body`. Closed 2026-12-26 by independent Phase B review after confirming `app/api/contact/route.ts:11-14` imports both helpers from `@/lib/security/body` with no duplicate definitions remaining.

## Independent review

**Status:** passed
**Target commit:** 6e9329b39c73fe233e0280d9dc8b1e5cdb55848b
**Base commit:** 720d8ad71d36ea9bdb490d133dbdd125eeea1e0b
**Base ref:** refs/heads/main
**Spec hash:** 643b9edd0ca02d08dd49d3c0082e3ead4df6c1bbf051cd429418f0ad9945bbe0
**Prepared by:** antigravity
**Builder model:** unknown (runtime did not expose exact model)
**Requested reviewer:** antigravity
**Requested model:** unknown (runtime did not expose exact model)
**Requested execution:** automatic
**Requested at:** 2026-12-26T20:06:00Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** antigravity
**Reviewer model:** unknown (runtime did not expose exact model)
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-12-26T20:07:15Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** passed
**Check result:** not-required

## Commands

- `git rev-parse HEAD`: pass (`6e9329b39c73fe233e0280d9dc8b1e5cdb55848b`)
- `git merge-base HEAD refs/heads/main`: pass (`720d8ad71d36ea9bdb490d133dbdd125eeea1e0b`)
- `Get-FileHash -Algorithm SHA256 -Path 'blueprint/context/current-feature.md'`: pass (`643b9edd0ca02d08dd49d3c0082e3ead4df6c1bbf051cd429418f0ad9945bbe0`)
- `pnpm exec tsc --noEmit`: pass
- `pnpm lint`: pass
- `Select-String` reference scan (`cloudhike`, `AUTH_*`, `localStorage`, `sessionStorage` in `app/`, `components/`, `lib/`, `drizzle/`): pass (0 matches)
- `Select-String` em-dash scan across diff files: pass (0 matches)
- `git ls-files '.env*'`: pass (only `.env.example` tracked)
- `git grep` secret-pattern scan across tracked source files and `.env.local` value check: pass (`ENV_SECRET_VALUE_HITS=0`, server-only env names only in server files/docs)
- `Select-String` `.next/static/` scan: unavailable (`.next/static/` not present in this checkout; `pnpm build` was not re-run in this read-only pass)
- `pnpm audit --prod`: unavailable (not re-run in this offline read-only review pass)
- Unit test runner: unavailable (none configured in `AGENTS.md`)
- Browser test runner: unavailable (none configured in `AGENTS.md`)
- `Verify` command: unavailable (none configured in `AGENTS.md`)

## Evidence

- Verified `lib/auth/supabase.ts`: server-only guard (`typeof window !== "undefined"`), cookie hardening (`httpOnly: true`, `secure: process.env.NODE_ENV === "production"`, `sameSite: "lax"`, `path: "/"`, 7-day `maxAge` / `0` on deletion), `createSupabaseAdminClient()` backed strictly by server-only `SUPABASE_SECRET_KEY`/`SUPABASE_SERVICE_ROLE_KEY`.
- Verified `lib/auth/session.ts`: short-circuits via `hasSupabaseAuthCookie()`, caches per render via React `cache()`, calls authoritative `supabase.auth.getUser()` (never `getSession().user` or `user_metadata`), and verifies active `admin_users` allowlist row (`auth_user_id` + `is_active = true`).
- Verified `app/api/auth/*`: `login`, `logout`, `request-password-reset`, `reset-password` enforce `assertSameOrigin`, body limits, Zod validation, rate limiting, and `Cache-Control: no-store`; `login` signs out and clears `sb-*` cookies on non-admin/DB error with zero tokens in JSON; `request-password-reset` fails closed if `NEXT_PUBLIC_SITE_URL` is unset in production and avoids email enumeration; `callback` strictly allowlists `next` to `/admin/reset-password` or `/admin`.
- Verified `app/api/admin/projects/upload/route.ts`: enforces `assertSameOrigin`, `requireAdminApiSession()`, 5 MB file / 6 MB `Content-Length` envelope limits, strict MIME allowlist (`image/jpeg`, `image/png`, `image/webp`, `image/avif`) plus matching magic-byte header checks, random UUID keys (`projects/<uuid>.<ext>`), `upsert: false`, `Cache-Control: no-store`, and redacted error responses.
- Verified `drizzle/migrations/0001_enable_rls.sql`: enables RLS and runs `REVOKE ALL ... FROM anon, authenticated` on all 6 `public` tables (`admin_users`, `audit_events`, `enquiries`, `projects`, `services`, `site_settings`).
- Verified `next.config.ts`: `images.remotePatterns` tightly scoped to `https://<supabase-host>/storage/v1/object/public/project-media/**`; all security headers and `no-store` rules preserved.
- Verified repairs for `F-01` (`ProjectFormModal.tsx:250-275`), `F-02` (`useDialogFocusTrap.ts`, `AdminShell.tsx`, `MobileNav.tsx`, `SiteHeader.tsx`), and `F-03` (`app/api/contact/route.ts:11-14`).
- Verified `components/admin/ProjectFormModal.module.css` uses CSS design tokens with zero raw hex values.
- Verified `package.json` pins `pnpm@12.31.0`, `@supabase/ssr` `0.12.7`, and `@supabase/supabase-js` `2.121.0`; `pnpm-workspace.yaml` retains `esbuild: true`.

## Findings

- Closed: `F-01` (P2), `F-02` (P2), `F-03` (P3)
- Open (non-blocking): `F-04` (P3), `F-05` (P3)
- Blocking (P0/P1): None

## Remaining risk

- No unit test runner, browser test runner, or `Verify` command is configured in `AGENTS.md`.
- `.next/static/` was absent in this checkout during the audit pass, so static bundle secret scanning could not be re-run without running `pnpm build` (skipped to keep the review read-only).
- `pnpm audit --prod` was not re-run in this offline read-only review pass.
- Supabase leaked-password-protection advisor warning noted in handoff context remains unverified via live MCP in this read-only pass.
- Netlify production/preview environment variables are not yet configured for v2 (`DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`).
- `@supabase/ssr` Server Component limitation: without Next.js proxy/middleware, refreshed auth cookies produced inside pure Server Component renders cannot be written back to the browser until a Route Handler runs.
- Documentation drift outside this code diff: `AGENTS.md` and `blueprint/context/coding-standards.md` still mention `pnpm@12.8.1` and CloudHike.
- `Reviewer model` is recorded as `unknown (runtime did not expose exact model)` because the runtime did not expose its exact model identifier.

## Try it now

Run or do:

```powershell
pnpm start
# Sign in at http://localhost:3000/admin/login with your Supabase owner credentials,
# then open http://localhost:3000/admin/projects, click "New project", and test uploading a PNG/WebP cover image.
```

Expected:

- Sign-in succeeds via `@supabase/ssr` HTTP-only cookies and loads the live Supabase-backed admin dashboard.
- Uploading a valid PNG/JPEG/WebP/AVIF image persists to the Supabase `project-media` Storage bucket and renders a cover preview inside `ProjectFormModal`.
- Uploading an SVG or file larger than 5 MB returns a clear inline error.

This proves:

Supabase Postgres, server-side HTTP-only SSR Auth with the `admin_users` allowlist, and validated Storage uploads to `project-media` work end to end.
