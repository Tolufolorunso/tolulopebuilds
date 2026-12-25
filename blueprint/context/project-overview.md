# Tolulopebuilds - Project Overview

<!-- blueprint:source-hash 543db13e722c3fc51e4a504cd15af538e12539bf9b95677c64c95d55fca00f3a -->

> Founder-led digital solutions studio website and private single-owner admin dashboard built to generate qualified project enquiries and manage published portfolio projects.

**Requirements source:** TOLULOPEBUILDS_WEBSITE_GUIDE.md

## Problem

Tolulopebuilds needs a credible service-business website rather than a personal developer portfolio, generic AI landing page, or software marketplace. It connects a fast, static-first public marketing experience (with real imagery, smooth motion, and top-notch SEO) with a private admin dashboard where the owner tracks incoming enquiries and publishes portfolio projects without editing source code.

## Users

- **Public visitors (unauthenticated)** - prospective clients across small and medium-sized businesses, private schools and education providers, NGOs and foundations, and startups, founders, consultants, and international businesses. Need plain-language service explanations, polished visual proof of capability, and a straightforward enquiry workflow.
- **Studio owner (authenticated allowlisted admin)** - single private owner in v1. Needs secure sign-in to inspect incoming enquiries, update statuses, store private internal notes, and manage published portfolio projects. No public registration, customer portal, or multi-tenant access.

## Usage model

- **Operation:** Static-first public marketing website plus Postgres-backed enquiry capture, published project showcase, and private single-owner admin dashboard.
- **Strict DB boundary:** CloudHike Postgres is used **only** for `enquiries`, `admin_users` / `audit_events`, and `projects`. Public marketing pages (`/`, `/services`, `/services/[slug]`, `/solutions`, `/about`, `/contact`, `/privacy`, `/terms`) render statically from code/config with zero DB reads on page load.
- **Trust boundaries:** Public untrusted input enters through `POST /api/contact` and `POST /api/auth/login` (Zod validation, body size limit, honeypot, rate limiting, redacted errors). Admin reads and mutations require server-side CloudHike Auth session validation, an active `admin_users` allowlist record, and origin/CSRF checks on every handler.
- **Secrets and data exposure:** Database and Auth secrets stay strictly server-only and out of Git, client bundles, browser storage, and logs. Public reads never expose `admin_notes` or enquiry listings.
- **Compulsory production rules:** Follow `blueprint/reference/` (and approved visual decisions in `decisions.md`), reuse shared components across all public and admin pages, ship complete production copy with zero placeholder text or fake client/metric claims, use high-quality fast-loading local imagery in `public/images/`, use the Tolulopebuilds brand logo as favicon, and remove default Next.js boilerplate assets.
- **Explicit v1 exclusions:** Customer registration or portals, online payments or subscriptions, public money/budget fields on `/contact`, complex CRM pipelines, multi-tenant organisations, public AI chatbot or live chat, blog/CMS rich-text editor, newsletter platform, public visitor file uploads, complex role hierarchies, mobile app, and automated proposal generation.

## Features

In `build-plan.md` order (8 total features; Features 1 to 4 shipped on `main`):

1. **Design System, Reusable Components & Layout Shell** *(done)* - Removed Tailwind CSS; configured MUI, `Inter`, and centralised light-and-purple tokens; built shared UI, form, layout, and public navigation shell primitives.
2. **CloudHike Postgres & Drizzle Data Layer** *(done)* - Provisioned CloudHike project `tolulopebuilds` (Postgres 16) via MCP; configured singleton `pg` pool (`max: 5`), Drizzle singleton with redacted error listener, 6-table migration, and explicit-column public queries.
3. **Homepage & Visual Review Gate** *(done)* - Built the 10-section homepage matching `home.png` with shared components and responsive layouts.
4. **Public Marketing Pages, Contact API & SEO** *(done)* - Built `/services`, `/services/[slug]`, `/solutions`, `/work`, `/work/[slug]`, `/about`, `/privacy`, `/terms`, `/contact` (8 fields, no budget/money field), branded `not-found`, validated/rate-limited `POST /api/contact`, `robots.txt`, `sitemap.xml`, and `noindex` admin layout.
4a. **Public Site Visual Upgrade, Motion, Static-First Architecture, Mobile Fixes & SEO** *(next)* - Fix mobile hamburger menu and `/contact` mobile ergonomics; move services and public site config to static zero-DB modules; add high-quality fast-loading images in `public/images/`, brand logo favicon/manifest, and remove default Next.js images; enrich empty-feeling pages honestly (hiding the empty Selected Work box on `/` until projects exist); add `motion` (`motion/react`) animations across all pages; upgrade SEO with `metadataBase`, `title.template`, dynamic OG/Twitter preview images, and JSON-LD structured data.
5. **Admin Authentication, Shell & Enquiry Management** - Deploy CloudHike Auth via MCP; build private owner login, session/logout/password-reset flows with HTTP-only cookies, CSRF/origin checks, and `admin_users` allowlist enforcement; build shared admin shell, live overview, searchable/filterable/paginated enquiries list, and enquiry detail with immutable submissions, status updates, private notes, archiving, and audit logging.
6. **Admin Projects Management** - Build owner portfolio management UI (`/admin/projects`) and guarded `/api/admin/projects*` endpoints with Zod validation, origin/CSRF checks, `admin_users` allowlist enforcement, and `audit_events` logging.
7. **Production QA, Security Hardening & Launch** - Run end-to-end functional, security, WCAG 2.2 AA accessibility, and 360px to 1440px responsive QA; confirm CloudHike availability/backups; configure production env vars and security headers; deploy and verify live enquiry and admin flows.

## Data model

Active runtime storage in **CloudHike Postgres (Postgres 16)** (`drizzle/migrations/`) uses UUID primary keys, `TIMESTAMPTZ` timestamps, parameterised Drizzle queries, explicit column selects, constraints, and indexes.

### `enquiries`

- `id` (UUID, PK), `full_name` (TEXT), `email` (TEXT, normalised, indexed), `company` (TEXT, nullable), `country` (TEXT), `service` (TEXT, indexed), `budget_range` (TEXT, nullable, unused on public form), `project_description` (TEXT, immutable without audit trail), `timeline` (TEXT, nullable), `referral_source` (TEXT, nullable)
- `status` (TEXT, default `new`, indexed, CHECK-constrained to 8 statuses), `admin_notes` (TEXT, nullable, never public)
- `created_at` (TIMESTAMPTZ, indexed), `updated_at` (TIMESTAMPTZ), `archived_at` (TIMESTAMPTZ, nullable)

### `admin_users`

- `id` (UUID, PK), `auth_user_id` (TEXT, unique), `email` (TEXT, unique), `display_name` (TEXT, nullable), `role` (TEXT, default `owner`), `is_active` (BOOLEAN, default `true`), `created_at` / `updated_at` (TIMESTAMPTZ)
- Bootstrapped out-of-band via CloudHike Auth plus controlled SQL; never writable from public routes.

### `projects`

- `id` (UUID, PK), `title` (TEXT), `slug` (TEXT, unique), `summary` (TEXT), `description` (TEXT, nullable), `category` (TEXT, indexed), `project_type` (TEXT, CHECK: `client` | `concept` | `internal`)
- `cover_image_url` (TEXT, nullable), `gallery` (JSONB `string[]`), `technologies` (JSONB `string[]`), `is_featured` / `is_published` (BOOLEAN), `display_order` (INTEGER), `created_at` / `updated_at` (TIMESTAMPTZ)
- Composite index `(is_published, is_featured, display_order)`

### `audit_events`

- `id` (UUID, PK), `admin_user_id` (UUID FK -> `admin_users.id` ON DELETE RESTRICT), `entity_type` (TEXT), `entity_id` (UUID), `action` (TEXT), `metadata` (JSONB, non-sensitive only), `created_at` (TIMESTAMPTZ, indexed).

> Note: `services` and `site_settings` tables remain intact from Feature 2 without destructive schema changes, while public marketing routes read services and public studio config statically from `lib/config/` so marketing pages never depend on DB availability. `projects` and `enquiries` contain zero mockup rows.

## Tech stack

- **Next.js `16.5.3` (App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true`)** - Server Components by default, static pre-rendering for marketing routes, Route Handlers for contact/auth/admin APIs, root `app/` layout.
- **React `19.3.1` & TypeScript `5.9.3` (strict)** - functional components and typed server/client boundaries.
- **pnpm (`pnpm@12.8.1`)** - package management and scripts (see `AGENTS.md`).
- **Material UI (`@mui/material@9.6.0`, `@mui/material-nextjs@9.6.0`, `@emotion/*`) + `lucide-react@1.96.0` + `motion` (`motion/react`) + Custom CSS / CSS Modules** - centralised theme tokens (`theme/tokens.css`, `theme/theme.ts`). **No Tailwind CSS.**
- **CloudHike Postgres 16 + `pg@8.23.1` (`max: 5` singleton pool) + `drizzle-orm@0.45.4` + `drizzle-kit@0.31.11`** - persistent storage and versioned migrations in `drizzle/migrations/`.
- **CloudHike Auth HTTP API** - email/password sign-in, session validation, sign-out, and password reset proxied via server routes with HTTP-only cookies and `admin_users` allowlist (deployed in Feature 5).
- **Zod (`zod@4.6.7`)** - server-side validation for all untrusted input.
- **Excluded stack:** No Tailwind CSS, Supabase, Firebase, Prisma, Redis (in v1), or custom password/auth cryptography.

## Monetization

Service-business lead generation converting qualified enquiries into scoped paid website, software, and AI automation projects. No online checkout, fixed-price catalog, public budget/money fields on `/contact`, or subscriptions in v1.

## UI/UX

Light-first, editorial, high-contrast studio visual system shared across both the public website and private admin dashboard (white/off-white surfaces, deep charcoal/navy ink, restrained `#6554D9` purple accent, `Inter` typography, smooth `motion` animations respecting `prefers-reduced-motion`, fast-loading local imagery in `public/images/`, Tolulopebuilds brand logo favicon, WCAG 2.2 AA target, honest loading/empty/error/success/disabled states). Exact tokens and copy rules live in `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Section 6 and `blueprint/reference/design-system.png`.

### Main routes

- **Public:** `/` (static-first), `/services`, `/services/[slug]`, `/solutions`, `/about`, `/contact`, `/privacy`, `/terms` (static-first marketing; `/contact` writes to Postgres only on `POST /api/contact`), `/work`, `/work/[slug]` (live published Postgres projects).
- **Admin (private, `noindex`):** `/admin/login`, `/admin`, `/admin/enquiries`, `/admin/enquiries/[id]` (Feature 5); `/admin/projects` (Feature 6).

## Deployment

- **Environments:** Local (`.env.local`, gitignored), Preview, and Production with isolated databases and variables.
- **Commands:** `pnpm build` / `pnpm start` (plus `db:generate`, `db:migrate`, `db:seed:services` in `package.json`).
- **Host:** Netlify or another approved Next.js-compatible host. `> TODO: Confirm final host and custom domain before Feature 7.`
- **Env vars by name:** `DATABASE_URL`, `DIRECT_URL`, `AUTH_URL`, `AUTH_PUBLISHABLE_KEY`, `AUTH_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`, `ADMIN_CONTACT_EMAIL`, `WHATSAPP_NUMBER` (optional future: email provider keys, CloudHike Storage `S3_*`).
- **CloudHike availability note:** Free Postgres runs on a shared server (30 direct / 200 pooled connections, 30s timeout, 500 MB / 128 MB RAM) and may sleep when idle; static-first marketing pages remain instant even while Postgres sleeps, while live enquiry submission, published project pages, and admin routes require DB availability. Decide Free vs Pro/always-on before launch. Never add fake keep-alive pings.

## Open questions

- **Owner decisions overriding earlier guide wording:**
  - `blueprint/context/decisions.md` and `project-plan.md` mandate zero mockup/demo fixtures and honest empty states, omit money/budget fields from `/contact`, and restrict Postgres strictly to Enquiries, Admin Auth/Audit, and Published Projects (making services and public studio settings static rather than DB-managed in v1).
- **Pending pre-launch owner inputs (Features 5 to 7):** Live studio contact email, optional WhatsApp number, social links, custom domain (`NEXT_PUBLIC_SITE_URL`), hosting provider, CloudHike Free vs Pro production tier, optional email notification provider, and legal sign-off on `/privacy` and `/terms`.
