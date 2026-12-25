# Feature: CloudHike Postgres & Drizzle Data Layer

**From build-plan:** feature 2
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/cloudhike-postgres-drizzle-data-layer`

## Goal

Provision the CloudHike Postgres 16 database using the connected CloudHike MCP server, configure a shared singleton `pg` connection pool (`max: 5`) with Drizzle ORM and versioned SQL migrations in `drizzle/migrations/`, define all six core tables with constraints and indexes, and expose typed, explicit-column public server queries so upcoming pages read live Postgres data with zero mockup rows.

## Requirements

Copied verbatim from `TOLULOPEBUILDS_WEBSITE_GUIDE.md` and `blueprint/context/decisions.md`:

### From `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Section 8.1, 8.2 & 8.3 (CloudHike Postgres)

- `1. Postgres — required.` *(do not deploy Redis, Storage, or Auth in this feature; Auth is Feature 7)*
- `Keep .env.local out of Git.`
- `Add .env* to .gitignore, while retaining safe example files such as .env.example.`
- `Never print secrets in terminal output, logs, screenshots, AI chat, or documentation.`
- `Never prefix secret variables with NEXT_PUBLIC_.`
- `Use a small connection pool. CloudHike recommends a pool of approximately 3–5 connections and reusing it across development hot reloads.`
- `If using Drizzle, initialise it once using this shared pool. Do not create a new pool for every request.`
- `Use DATABASE_URL for normal application queries. Use DIRECT_URL for migrations only if CloudHike supplies it and the migration tool requires a direct connection.`

### From `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Section 9 (Database design & data access rules)

- `Use UUID primary keys and TIMESTAMPTZ timestamps. Add indexes for fields used in filtering and sorting. Use migrations.`
- `Add constraints for allowed statuses. Add indexes on created_at, status, service, and email as appropriate.`
- `project_type TEXT not null (client, concept, internal).`
- `Public visitors can create an enquiry through the validated contact endpoint.`
- `Public visitors can read only published projects and visible services.`
- `Public visitors cannot list, search, update, or delete enquiries.`
- `Admin reads and writes require server-side session validation plus an active admin_users record.`
- `Admin notes must never be included in public API responses.`
- `Use explicit select fields rather than returning entire database rows by default.`
- `Do not expose raw database errors to visitors.`

### From `blueprint/context/decisions.md`

- `[1-10] Production-only content and data (no placeholders, no mockup data): Never ship placeholder copy (lorem ipsum, TBD markers, or stub legal pages) and never use mockup, fake, or dummy datasets (no invented concept/demo project fixtures or fake enquiries). All pages must use complete production studio copy and live CloudHike Postgres queries with honest empty states when zero records exist.`

### From `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Section 20 (Working rules)

- `Before adding a dependency, explain why it is needed and prefer the smallest suitable option.`
- `Use migrations; do not make undocumented production schema changes.`

## In scope

- Provision a CloudHike project (`tolulopebuilds`) and deploy **Postgres only** via CloudHike MCP (`create_project`, `deploy_services`, `wait_for_services`). Verified via `list_projects` that the workspace currently has `0` projects.
- Fetch connection env vars via CloudHike MCP `get_environment` and write them straight into git-ignored `.env.local` (never printing values in chat or logs). Update `.gitignore` with `!.env.example` and add a secret-free `.env.example` listing only variable names (`DATABASE_URL=`, `DIRECT_URL=`).
- Install minimal dependencies via `pnpm`:
  - Runtime: `pg` (official node-postgres driver), `drizzle-orm` (typed SQL query builder and ORM).
  - Dev: `@types/pg` (TypeScript types for `pg`), `drizzle-kit` (SQL migration generator and runner).
- Shared database client `lib/db/index.ts` exporting `pool` (singleton `Pool` with `max: 5` cached on `globalThis` outside production) and `db` (`drizzle(pool, { schema })`), plus a runtime guard preventing browser import.
- Drizzle configuration `drizzle.config.ts` targeting `lib/db/schema.ts`, outputting migrations to `drizzle/migrations/`, and connecting via `DIRECT_URL ?? DATABASE_URL`.
- Complete schema in `lib/db/schema.ts` for all 6 tables: `enquiries`, `admin_users`, `projects`, `services`, `site_settings`, and `audit_events` (UUID PKs, `TIMESTAMPTZ`, CHECK constraints, unique constraints, indexes).
- Versioned SQL migration generated with `pnpm drizzle-kit generate` and applied via `pnpm drizzle-kit migrate`.
- Optional idempotent seed script `lib/db/seed-services.mjs` (`onConflictDoNothing`) inserting **only** the 4 official studio service categories from `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Section 1.3 (`business-websites`, `website-business-automation`, `ai-solutions`, `web-mobile-applications`). Zero rows inserted into `projects`, `enquiries`, `admin_users`, `site_settings`, or `audit_events`.
- Typed server-only public read module `lib/db/queries/public.ts` with explicit column selections (`getVisibleServices`, `getServiceBySlug`, `getPublishedProjects`, `getPublishedProjectBySlug`, `getPublicSiteSettings`) plus safe connection-outage error helper `lib/db/errors.ts`.
- Read-only verification via CloudHike MCP (`list_tables`, `describe_table`, `query_database`) confirming all 6 tables, constraints, indexes, and row counts (`services = 4` if seeded, `projects = 0`, `enquiries = 0`).
- Verification via `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, and a client-bundle secret check confirming `DATABASE_URL` / `DIRECT_URL` do not appear in browser output.

## Out of scope

- Deploying CloudHike Auth, Storage, Redis, Email, or AI services (Auth is Feature 7; Storage/Email are optional later).
- Contact submission API route `POST /api/contact` and Zod request schemas (Feature 6).
- Admin authentication, login/logout/session routes, and owner `admin_users` bootstrap row (Feature 7).
- Any UI pages or components (Features 3 through 9).
- Any mockup, fake, or demo rows in `projects` or `enquiries`.
- Calling `execute_sql` via MCP (migrations live in versioned `drizzle/migrations/` and run via `drizzle-kit migrate`).
- Fake keep-alive pings or cron jobs for CloudHike Free Postgres sleep behavior.

## Build loop

Build one small step at a time. Follow `workflow.stepReview` in `blueprint/config.json`: `feature` produces one review packet after all steps (no per-step pause; `workflow.checkpointCommits` is `disabled`). `/complete` creates the final feature commit. Note: because Feature 2 introduces database migrations and data access, `qualityGates.regular.independentReview` (`when-sensitive`) will select an independent review before `/complete`.

## Build steps

- [x] **Step 1 - Provision CloudHike Postgres via MCP and configure env files** - Create project `tolulopebuilds` via `cloudhike.create_project`, deploy `["postgres"]` via `cloudhike.deploy_services`, wait until `ready` via `cloudhike.wait_for_services`, inspect variable names with `get_environment(format: "names")`, write `.env.local` directly from `get_environment(format: "dotenv")` without printing secret values, add `!.env.example` to `.gitignore`, and create a secret-free `.env.example`. *Done when:* `get_project` shows `postgres` status `ready`, `.env.local` exists and is confirmed ignored by `git check-ignore .env.local`, `.env.example` contains only empty keys (`DATABASE_URL=`, `DIRECT_URL=` if present), and zero secret values were logged or printed.
- [x] **Step 2 - Install Drizzle/`pg`, create shared pool, and define schema** - Install `pg`, `drizzle-orm`, `@types/pg`, and `drizzle-kit` via `pnpm`. Add `drizzle.config.ts`, `lib/db/index.ts` (singleton `Pool` with `max: 5` on `globalThis` outside production, server-only runtime guard), `lib/db/errors.ts` (safe outage/unavailable classifier), and `lib/db/schema.ts` defining `enquiries`, `admin_users`, `projects`, `services`, `site_settings`, and `audit_events` with UUID PKs, `TIMESTAMPTZ`, CHECK constraints, unique constraints, and indexes. *Done when:* `pnpm exec tsc --noEmit` exits `0`, `lib/db/index.ts` uses `max: 5` and caches the pool on `globalThis` outside production, and `lib/db/schema.ts` covers all 6 tables with the exact allowed `enquiries.status` and `projects.project_type` constraints.
- [x] **Step 3 - Generate and apply Drizzle migration, and seed the 4 official services** - Run `pnpm exec drizzle-kit generate` to create the initial SQL migration under `drizzle/migrations/`, review the generated SQL (confirm UUIDs, `TIMESTAMPTZ`, CHECK constraints, unique constraints, FKs, and indexes), apply it with `node --env-file=.env.local` / `drizzle-kit migrate` against `DIRECT_URL` (or `DATABASE_URL` when unpooled), and add + run idempotent `lib/db/seed-services.mjs` inserting only the 4 real official service categories (`onConflictDoNothing`). *Done when:* `drizzle/migrations/` contains the reviewed SQL migration, migration applies cleanly on CloudHike Postgres, CloudHike MCP `list_tables` and `describe_table` confirm all 6 tables match the schema, and `query_database` confirms `services` has `4` rows while `projects` and `enquiries` each have `0` rows.
- [x] **Step 4 - Add typed public server queries and convenience db scripts** - Create `lib/db/queries/public.ts` exporting `getVisibleServices`, `getServiceBySlug`, `getPublishedProjects`, `getPublishedProjectBySlug`, and `getPublicSiteSettings` using explicit Drizzle column selections (no `admin_notes`, no `enquiries`, no `admin_users`, no `audit_events` exposed), merging `site_settings` with non-secret `getPublicSiteConfig()` fallbacks. Add minimal `package.json` scripts (`db:generate`, `db:migrate`, `db:seed:services`) using `node --env-file=.env.local` so Node loads local env vars cleanly without adding `dotenv`. *Done when:* Every public query uses explicit column selects, filters `isVisible = true` / `isPublished = true`, catches DB outage errors via `lib/db/errors.ts` cleanly without leaking raw SQL errors, and `lib/db/queries/public.ts` returns the 4 seeded services and `[]` for projects against live CloudHike Postgres.
- [x] **Step 5 - Verify types, lint, build, and bundle secret hygiene** - Run `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build`; scan `.next/static/` for `DATABASE_URL`, `DIRECT_URL`, and `postgresql://` / `postgres://` strings; confirm `git status --short` excludes `.env.local`. *Done when:* `tsc`, `lint`, and `build` all exit `0`, `.next/static/` has `0` matches for DB env var names or connection URLs, and `git check-ignore .env.local` confirms `.env.local` is ignored.

## Files / areas

- Modify: `.gitignore` (add `!.env.example`), `package.json` & `pnpm-lock.yaml` (add `pg`, `drizzle-orm`, `@types/pg`, `drizzle-kit`, and `db:*` scripts)
- Create:
  - `.env.example` (variable names only, zero secrets)
  - `.env.local` (git-ignored, written from CloudHike MCP `get_environment`)
  - `drizzle.config.ts`
  - `drizzle/migrations/*` (generated versioned SQL migration + Drizzle meta)
  - `lib/db/index.ts`
  - `lib/db/schema.ts`
  - `lib/db/errors.ts`
  - `lib/db/seed-services.mjs`
  - `lib/db/queries/public.ts`

## Data / contracts

### Table contracts (locked for Features 3 through 9)

1. **`enquiries`**:
   - `id` UUID PK default `gen_random_uuid()`
   - `full_name` TEXT not null
   - `email` TEXT not null (normalised lowercase at write time; indexed)
   - `company` TEXT nullable
   - `country` TEXT not null
   - `service` TEXT not null (indexed)
   - `budget_range` TEXT nullable
   - `project_description` TEXT not null
   - `timeline` TEXT nullable
   - `referral_source` TEXT nullable
   - `status` TEXT not null default `'new'` (CHECK in `'new'`, `'reviewing'`, `'contacted'`, `'proposal_sent'`, `'in_progress'`, `'won'`, `'lost'`, `'archived'`; indexed)
   - `admin_notes` TEXT nullable (never selected in public queries)
   - `created_at` TIMESTAMPTZ not null default `now()` (indexed)
   - `updated_at` TIMESTAMPTZ not null default `now()`
   - `archived_at` TIMESTAMPTZ nullable
2. **`admin_users`**:
   - `id` UUID PK default `gen_random_uuid()`
   - `auth_user_id` TEXT not null unique
   - `email` TEXT not null unique
   - `display_name` TEXT nullable
   - `role` TEXT not null default `'owner'`
   - `is_active` BOOLEAN not null default `true`
   - `created_at` TIMESTAMPTZ not null default `now()`
   - `updated_at` TIMESTAMPTZ not null default `now()`
3. **`projects`**:
   - `id` UUID PK default `gen_random_uuid()`
   - `title` TEXT not null
   - `slug` TEXT not null unique
   - `summary` TEXT not null
   - `description` TEXT nullable
   - `category` TEXT not null (indexed)
   - `project_type` TEXT not null (CHECK in `'client'`, `'concept'`, `'internal'`)
   - `cover_image_url` TEXT nullable
   - `gallery` JSONB (`string[]`) not null default `'[]'::jsonb`
   - `technologies` JSONB (`string[]`) not null default `'[]'::jsonb`
   - `is_featured` BOOLEAN not null default `false`
   - `is_published` BOOLEAN not null default `false`
   - `display_order` INTEGER not null default `0`
   - `created_at` TIMESTAMPTZ not null default `now()`
   - `updated_at` TIMESTAMPTZ not null default `now()`
   - Composite index `(is_published, is_featured, display_order)`
4. **`services`**:
   - `id` UUID PK default `gen_random_uuid()`
   - `title` TEXT not null
   - `slug` TEXT not null unique
   - `short_description` TEXT not null
   - `description` TEXT nullable
   - `deliverables` JSONB (`string[]`) not null default `'[]'::jsonb`
   - `is_visible` BOOLEAN not null default `true`
   - `display_order` INTEGER not null default `0`
   - `created_at` TIMESTAMPTZ not null default `now()`
   - `updated_at` TIMESTAMPTZ not null default `now()`
   - Composite index `(is_visible, display_order)`
5. **`site_settings`**:
   - `id` INTEGER PK default `1` (CHECK `id = 1`, single-row guarantee)
   - `studio_name` TEXT not null default `'Tolulopebuilds'`
   - `contact_email` TEXT nullable
   - `whatsapp_number` TEXT nullable
   - `social_links` JSONB (`Record<string, string>`) not null default `'{}'::jsonb`
   - `default_meta_title` TEXT nullable
   - `default_meta_description` TEXT nullable
   - `updated_at` TIMESTAMPTZ not null default `now()`
6. **`audit_events`**:
   - `id` UUID PK default `gen_random_uuid()`
   - `admin_user_id` UUID not null references `admin_users(id)` on delete restrict
   - `entity_type` TEXT not null
   - `entity_id` UUID not null
   - `action` TEXT not null
   - `metadata` JSONB not null default `'{}'::jsonb`
   - `created_at` TIMESTAMPTZ not null default `now()` (indexed)

### Connection and error behavior

- App runtime uses `process.env.DATABASE_URL` with `max: 5` pooled connections on `globalThis` outside production.
- Migrations use `process.env.DIRECT_URL ?? process.env.DATABASE_URL`.
- `lib/db/errors.ts` exports `isDatabaseUnavailableError(error: unknown): boolean` checking known pg/network codes (`ECONNREFUSED`, `ENOTFOUND`, `ETIMEDOUT`, `ECONNRESET`, `57P03`, `57P01`, `08006`, `08001`, `08004`) so callers can surface a clean unavailable state without leaking raw DB errors.

## Testing

- **No unit test runner is configured yet** in `AGENTS.md` (run `/tests` later if desired).
- Verification relies on:
  - CloudHike MCP `get_project`, `list_tables`, `describe_table`, and read-only `query_database` confirming all 6 tables, constraints, indexes, and row counts (`services = 4`, `projects = 0`, `enquiries = 0`).
  - Idempotency check: running `db:seed:services` twice keeps `services` at `4` rows.
  - `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build`.
  - Bundle check scanning `.next/static/` for `DATABASE_URL`, `DIRECT_URL`, `postgresql://`, and `postgres://`.

## Notes for the AI

- **Sensitive gate:** This feature creates database migrations and connects persistent storage. Per `blueprint/config.json`, `qualityGates.regular.independentReview` is `when-sensitive`, so prepare for independent review after final verification and before `/complete`.
- **Secrets rule:** Never display values from `get_environment` or `.env.local` in terminal output, chat, diffs, or logs.
- **No CloudHike Auth yet:** Do not deploy `auth` or any extra service in Feature 2 (keeps CloudHike usage minimal until Feature 7).
- **No mockup rows:** Never seed sample projects or fake enquiries.

## Open questions

Before starting `/implement`, please confirm:

1. **CloudHike provisioning:** Create a new CloudHike project named **`tolulopebuilds`** and deploy **`postgres` only** via MCP right now? *(Recommended: yes, keeping `auth` for Feature 7. Note: CloudHike Free plan includes a shared Postgres 16 DB; Pro uses credits per hour.)*
2. **Initial `services` rows:** Run an idempotent seed script inserting **only** the 4 official studio service categories from `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Section 1.3 (`Business Websites`, `Website and Business Automation`, `AI Solutions`, `Web and Mobile Application Development`), keeping `projects` and `enquiries` strictly at `0` rows? *(Recommended: yes.)*


<!-- blueprint:completion {"schemaVersion":2,"specBytes":17195,"specSha256":"9106f6318fae48431a703fa18ee5ac4bcd6381dc52d356c8b33ea2e138a01ac1","branch":"refs/heads/feature/cloudhike-postgres-drizzle-data-layer","head":"af6dfa7bf2c45426087048a7e9122b7c2fd37b55","baseRef":"refs/heads/main","baseCommit":"4361dbcb5799e128fdc1950659a655d99b797ddb","sourceTree":"7bb80d54714c588f1cf30c7e5aaab962c1decac0","landing":"local-merge","absentOptional":[]} -->

## Findings

### 2/F-01 [P1] closed - Public query functions do not catch database outage errors via lib/db/errors.ts

**File:** lib/db/queries/public.ts:76
**Found:** 2026-12-25 by /audit independent current (scope: current; lenses: quality, security)
**Why it matters:** `blueprint/context/current-feature.md` Step 4 explicitly requires that every public query "catches DB outage errors via `lib/db/errors.ts` cleanly without leaking raw SQL errors." Currently `lib/db/errors.ts` (`isDatabaseUnavailableError` at line 26 and `DATABASE_UNAVAILABLE_MESSAGE` at line 31) has zero callers anywhere in the repository, and all five exported functions in `lib/db/queries/public.ts` (`getVisibleServices`:76, `getServiceBySlug`:93, `getPublishedProjects`:120, `getPublishedProjectBySlug`:161, `getPublicSiteSettings`:195) allow raw `pg` and Drizzle errors to propagate directly to callers.
**Suggested fix:** Wrap each query in `lib/db/queries/public.ts` with a shared helper that catches errors, classifies transient/outage failures with `isDatabaseUnavailableError(error)`, and throws a sanitized error using `DATABASE_UNAVAILABLE_MESSAGE` (or a documented typed outage error) without forwarding raw SQL text, parameters, or driver error metadata.
**Resolution:** Verified 2026-12-25 in fresh Phase B review against `af6dfa7bf2c45426087048a7e9122b7c2fd37b55`. All five exported public queries in `lib/db/queries/public.ts` are wrapped in `runPublicQuery` (lines 58-69), which checks `isDatabaseUnavailableError(error)` and throws `DatabaseUnavailableError` (using `DATABASE_UNAVAILABLE_MESSAGE` with no raw cause), and for other errors logs only the operation name plus extracted error code and throws a generic message.

### 2/F-02 [P1] closed - Shared pg.Pool has no error listener for idle connection disconnects

**File:** lib/db/index.ts:19
**Found:** 2026-12-25 by /audit independent current (scope: current; lenses: quality, performance)
**Why it matters:** `node-postgres` emits an `error` event on `Pool` whenever an idle backend connection fails or is terminated by the server. `blueprint/context/project-overview.md` documents that CloudHike Free Postgres runs on a shared server with a 30s timeout and may stop when idle. In Node.js, an `error` event with no listener attached throws an uncaught exception and can crash the server process.
**Suggested fix:** Attach `pool.on("error", (error) => { ... })` immediately after creating the `Pool` inside `createPool()`. Log only a redacted error code (never connection strings, credentials, or raw error objects).
**Resolution:** Verified 2026-12-25 in fresh Phase B review against `af6dfa7bf2c45426087048a7e9122b7c2fd37b55`. `createPool()` in `lib/db/index.ts:30-33` attaches `pool.on("error", ...)` immediately after pool creation and logs only `[db] idle pool error (code: ${code})` via `extractDatabaseErrorCode(error) ?? "UNKNOWN"`.

### 2/F-03 [P2] closed - Migration and seed scripts fail to fall back when DIRECT_URL is empty string

**File:** drizzle.config.ts:3
**Found:** 2026-12-25 by /audit independent current (scope: current; lens: quality)
**Why it matters:** `.env.example` declares `DIRECT_URL=` with an empty value. If `.env.local` keeps `DIRECT_URL=` blank while setting `DATABASE_URL`, `process.env.DIRECT_URL` is `""` rather than `undefined`. Both `drizzle.config.ts:3` and `lib/db/seed-services.mjs:75` use `??`, which keeps `""` instead of falling back to `DATABASE_URL`, causing `db:generate`, `db:migrate`, and `db:seed:services` to fail with a missing URL error.
**Suggested fix:** Replace `process.env.DIRECT_URL ?? process.env.DATABASE_URL` with `process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim()` in `drizzle.config.ts:3` and `lib/db/seed-services.mjs:75`.
**Resolution:** Verified 2026-12-25 in fresh Phase B review against `af6dfa7bf2c45426087048a7e9122b7c2fd37b55`. Both `drizzle.config.ts:3` and `lib/db/seed-services.mjs:75` now use `process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim()`.

### 2/F-04 [P2] closed - getDb() recreates the Drizzle instance on every call instead of reusing a singleton

**File:** lib/db/index.ts:33
**Found:** 2026-12-25 by /audit independent current (scope: current; lenses: quality, performance)
**Why it matters:** `blueprint/context/current-feature.md` quotes the requirement: "If using Drizzle, initialise it once using this shared pool." While `getDbPool()` caches the `Pool` (`max: 5`) on `globalThis`, `getDb()` calls `drizzle(getDbPool(), { schema })` on every invocation (line 34), rebuilding the Drizzle wrapper and schema map repeatedly.
**Suggested fix:** Cache the `ReturnType<typeof drizzle<typeof schema>>` instance on `globalForDb` alongside `tolulopebuildsPgPool` and return the cached instance from `getDb()`.
**Resolution:** Verified 2026-12-25 in fresh Phase B review against `af6dfa7bf2c45426087048a7e9122b7c2fd37b55`. `lib/db/index.ts:14,45-50` caches `tolulopebuildsDrizzleDb` (`NodePgDatabase<typeof schema>`) on `globalForDb` alongside `tolulopebuildsPgPool` and returns the singleton from `getDb()`.

### 2/F-05 [P2] closed - getPublishedProjects allows unbounded queries when limit is omitted or invalid

**File:** lib/db/queries/public.ts:150
**Found:** 2026-12-25 by /audit independent current (scope: current; lens: performance)
**Why it matters:** When `options.limit` is omitted, `<= 0`, or `NaN`, `getPublishedProjects` skips `.limit(...)` and selects all published project rows in one query. Although `projects` currently has zero rows, enforcing a default upper bound protects response size and memory as records grow.
**Suggested fix:** Compute `const effectiveLimit = Number.isFinite(options.limit) && (options.limit as number) > 0 ? Math.min(Math.trunc(options.limit as number), 100) : 100;` and always apply `.limit(effectiveLimit)`.
**Resolution:** Verified 2026-12-25 in fresh Phase B review against `af6dfa7bf2c45426087048a7e9122b7c2fd37b55`. `lib/db/queries/public.ts:146-151,169` always applies `.limit(effectiveLimit)` capped at `MAX_PUBLIC_PROJECTS_LIMIT` (100). A minor fractional-limit edge case (`0 < limit < 1` truncates to `0`) is tracked separately as `F-08`.

### 2/F-06 [P3] closed - Duplicate email and WhatsApp sanitization helpers in public queries

**File:** lib/db/queries/public.ts:45
**Found:** 2026-12-25 by /audit independent current (scope: current; lens: quality)
**Why it matters:** `lib/db/queries/public.ts:45-57` duplicates `sanitizeEmail` and `buildWhatsappUrl` from `lib/config/site.ts:66-72`, and re-implements HTTPS URL validation (`mapSocialLinks` vs `sanitizeHttpsUrl` at `lib/config/site.ts:81`). Because `public.ts` already imports `@/lib/config/site`, duplicating these helpers risks drift between database-backed settings and env fallbacks.
**Suggested fix:** Export `sanitizeEmail`, `buildWhatsappUrl`, and `sanitizeHttpsUrl` (accepting `string | null | undefined`) from `lib/config/site.ts` and reuse them in `lib/db/queries/public.ts`.
**Resolution:** Verified 2026-12-25 in fresh Phase B review against `af6dfa7bf2c45426087048a7e9122b7c2fd37b55`. `lib/config/site.ts:66-88` exports `sanitizeEmail`, `buildWhatsappUrl`, and `sanitizeHttpsUrl` accepting `string | null | undefined`, and `lib/db/queries/public.ts:3-6,76,247-248` imports and reuses all three.

### 2/F-07 [P3] closed - CHECK constraint SQL literals duplicate exported status and project type constants

**File:** lib/db/schema.ts:59
**Found:** 2026-12-25 by /audit independent current (scope: current; lens: quality)
**Why it matters:** `enquiries_status_check` (line 59) and `projects_type_check` (line 111) hardcode string lists that duplicate `ENQUIRY_STATUSES` (line 14) and `PROJECT_TYPES` (line 27). Future changes to either constant without updating the SQL check expression will let TypeScript types drift from Postgres constraints.
**Suggested fix:** Derive the SQL `in (...)` list directly from `ENQUIRY_STATUSES` and `PROJECT_TYPES` (or document the coupling if keeping literal SQL strings for stable Drizzle Kit snapshot output).
**Resolution:** Verified 2026-12-25 in fresh Phase B review against `af6dfa7bf2c45426087048a7e9122b7c2fd37b55`. Both `enquiries_status_check` (`lib/db/schema.ts:59-63`) and `projects_type_check` (`lib/db/schema.ts:112-116`) now include comments documenting alignment with `ENQUIRY_STATUSES` and `PROJECT_TYPES` for stable Drizzle Kit snapshots, and the literal lists match both exported constants and `drizzle/migrations/0000_pale_morlun.sql`.

## Independent review

**Status:** passed
**Target commit:** af6dfa7bf2c45426087048a7e9122b7c2fd37b55
**Base commit:** 4361dbcb5799e128fdc1950659a655d99b797ddb
**Base ref:** refs/heads/main
**Spec hash:** 9106f6318fae48431a703fa18ee5ac4bcd6381dc52d356c8b33ea2e138a01ac1
**Prepared by:** antigravity
**Builder model:** unknown (runtime did not expose exact model)
**Requested reviewer:** antigravity
**Requested model:** runtime default (exact model not known until reviewer starts)
**Requested execution:** automatic
**Requested at:** 2026-12-25T13:37:34.019Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** antigravity
**Reviewer model:** unknown (runtime did not expose exact model)
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-12-25T13:38:53.915Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** passed
**Check result:** not-required

## Handoff

Review the active spec and the complete `4361dbcb5799e128fdc1950659a655d99b797ddb..af6dfa7bf2c45426087048a7e9122b7c2fd37b55` delta in a fresh
session or isolated subagent without the builder conversation. Run all Audit lenses from scratch.
Run Check when required above. Do not edit product code, accept findings, or
reuse the existing findings as the review scope.

## Commands

- `git rev-parse HEAD`: pass (`af6dfa7bf2c45426087048a7e9122b7c2fd37b55`)
- `git merge-base refs/heads/main HEAD`: pass (`4361dbcb5799e128fdc1950659a655d99b797ddb`)
- `Get-FileHash -Algorithm SHA256 -Path 'blueprint/context/current-feature.md'`: pass (`9106f6318fae48431a703fa18ee5ac4bcd6381dc52d356c8b33ea2e138a01ac1`)
- `git status --short`: pass (only `blueprint/context/review.md` differed from `HEAD` prior to Phase B ledger and receipt updates)
- `pnpm exec tsc --noEmit`: pass (exit 0)
- `pnpm lint`: pass (exit 0)
- `git check-ignore -v .env.local`: pass (`.gitignore:34:.env*	.env.local`, exit 0)
- `git ls-files .env.local .env*`: pass (only `.env.example` tracked)
- `.next/static/` secret scan (`DATABASE_URL|DIRECT_URL|postgresql://|postgres://`): pass (0 matches)
- `Test-Path 'node_modules/drizzle-kit/bin.cjs'`: pass (`True`)
- Punctuation check (em dash, en dash, ellipsis) on source delta files: pass (0 matches)
- Unit test command: unavailable (no unit test runner configured in `AGENTS.md` or `package.json`)

## Evidence

- Reviewed complete `4361dbcb5799e128fdc1950659a655d99b797ddb..af6dfa7bf2c45426087048a7e9122b7c2fd37b55` delta (excluding `pnpm-lock.yaml` contents and non-constraint sections of `0000_snapshot.json`): `.env.example`, `.gitignore`, `package.json`, `drizzle.config.ts`, `drizzle/migrations/0000_pale_morlun.sql`, `drizzle/migrations/meta/_journal.json`, `drizzle/migrations/meta/0000_snapshot.json` (check constraints), `lib/config/site.ts`, `lib/db/errors.ts`, `lib/db/index.ts`, `lib/db/schema.ts`, `lib/db/queries/public.ts`, and `lib/db/seed-services.mjs`.
- Confirmed all 6 tables, UUID PKs, `TIMESTAMPTZ`, unique constraints, FK (`audit_events.admin_user_id -> admin_users.id ON DELETE RESTRICT`), CHECK constraints (`enquiries_status_check`, `projects_type_check`, `site_settings_singleton_check`), and indexes match `blueprint/context/current-feature.md`.
- Confirmed server-only runtime guard, singleton `pg.Pool` (`max: 5`) and singleton Drizzle instance cached on `globalThis`, and redacted `pool.on("error")` handler in `lib/db/index.ts`.
- Confirmed all 5 public queries in `lib/db/queries/public.ts` use explicit column selections, parameterized Drizzle predicates, `isVisible = true` / `isPublished = true` filters, bounded `.limit(effectiveLimit)`, and `runPublicQuery` outage/error sanitization via `lib/db/errors.ts`; zero public access to `enquiries`, `admin_users`, `audit_events`, or `admin_notes`.
- Confirmed `lib/db/seed-services.mjs` seeds only the 4 official studio service categories with `ON CONFLICT (slug) DO NOTHING`, `max: 1`, and `pool.end()` in `finally`.
- Confirmed `F-01` through `F-07` are resolved in the repaired code and moved to `closed` in `blueprint/context/findings.md`.

## Findings

- Closed: `F-01`, `F-02`, `F-03`, `F-04`, `F-05`, `F-06`, `F-07`
- Open: `F-08` (P3, fractional positive `limit` truncates to `LIMIT 0` in `lib/db/queries/public.ts:146`)
- Zero open or fixed P0/P1 findings remain.

## Remaining risk

- No unit test command is configured in `AGENTS.md` or `package.json`; pure helpers (`extractDatabaseErrorCode`, `isDatabaseUnavailableError`, `sanitizeEmail`, `buildWhatsappUrl`, `sanitizeHttpsUrl`, `effectiveLimit`, and `mapSocialLinks`) lack automated unit tests.
- `pnpm build` and live CloudHike Postgres MCP checks (`list_tables`, `describe_table`, `query_database`) were not re-run during this Phase B pass; secret scanning ran against the existing `.next/static/` output.
- `lib/db/queries/public.ts` has no UI callers yet (Features 3 through 5), so sleeping/unavailable database handling has not been exercised end-to-end at runtime.
- `lib/db/errors.ts` `extractDatabaseErrorCode` recurses on `error.cause` without a depth/visited guard (low risk for normal `pg`/Drizzle errors).
- `lib/db/seed-services.mjs` logs `error.message` directly on failure (CLI-only seed script; avoid exposing connection metadata if ever run in shared CI logs).
- Reviewer model identifier is unknown (`unknown (runtime did not expose exact model)`), so Blueprint cannot confirm whether the same or a different model performed the review.
