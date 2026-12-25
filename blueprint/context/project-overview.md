# Tolulopebuilds - Project Overview

<!-- blueprint:source-hash 4f57d9048a3c3652e0b356c3b23886181f27bd073ee11b3c9059e020480e1298 -->

> Founder-led digital solutions studio website and private single-owner admin dashboard built to generate qualified project enquiries and manage studio content.

**Requirements source:** TOLULOPEBUILDS_WEBSITE_GUIDE.md

## Problem

Tolulopebuilds needs a credible business website rather than a personal developer portfolio, generic AI landing page, or software marketplace. It connects a public marketing experience that explains studio services and captures qualified project enquiries with a private admin dashboard where the owner tracks leads and manages published services, projects, and non-secret studio settings without editing source code.

## Users

- **Public visitors (unauthenticated)** - prospective clients across small and medium-sized businesses, private schools and education providers, NGOs and foundations, and startups, founders, consultants, and international businesses. Need plain-language service explanations, honest capability proof, and a straightforward enquiry workflow.
- **Studio owner (authenticated allowlisted admin)** - single private owner in v1. Needs secure sign-in to inspect incoming enquiries, update statuses, store private internal notes, and manage services, projects, and studio settings. No public registration, customer portal, or multi-tenant access.

## Usage model

- **Operation:** Internet-facing public marketing website plus a private single-owner admin dashboard.
- **Trust boundaries:** Public untrusted input enters through enquiry submission and admin login endpoints and requires server-side validation, size limits, honeypot protection, server-side rate limiting, and redacted errors. Admin reads and mutations require server-side CloudHike Auth session validation, an active `admin_users` allowlist record, and origin/CSRF checks on every handler (never middleware or client flags alone).
- **Secrets and data exposure:** Database and Auth secrets stay strictly server-only and out of Git, client bundles, browser storage, and logs. Public reads return only published projects, visible services, and public studio settings; `admin_notes` and enquiry listings are never exposed publicly.
- **Compulsory production rules:** Every page/interface build must follow reference image(s) in `blueprint/reference/` (and active `prototypes/` where present), reuse shared components across all public and admin pages, and ship production-only content and live Postgres data with honest empty states (no placeholder texts, no mockup datasets, no fabricated proof).
- **Explicit v1 exclusions:** Customer registration or portals, online payments or subscriptions, complex CRM pipelines, multi-tenant organisations, public AI chatbot or live chat, blog/CMS rich-text editor, newsletter platform, public visitor file uploads, complex role hierarchies, mobile app, and automated proposal generation.

## Features

In `build-plan.md` order (7 total features; Features 1 to 3 shipped on `main`):

1. **Design System, Reusable Components & Layout Shell** *(done)* - Removed Tailwind CSS; configured MUI, `Inter`, and centralised light-and-purple tokens; built shared UI, form, layout, and public navigation shell primitives.
2. **CloudHike Postgres & Drizzle Data Layer** *(done)* - Provisioned CloudHike project `tolulopebuilds` (Postgres only) via MCP; configured singleton `pg` pool (`max: 5`), Drizzle singleton with redacted error listener, 6-table migration, 4 official service seeds, and explicit-column public queries.
3. **Homepage & Visual Review Gate** *(done, headline)* - Built the 10-section homepage matching `home.png` with live Postgres streaming via `<Suspense>`, `ScrollReveal`, `ProjectCard`, honest empty work state, and drop-in `public/images/` props.
4. **Public Marketing Pages, Contact API & SEO** *(next)* - Build Services, Service Detail, Solutions, Our Work, Project Detail, About, Privacy, Terms, and Contact UI backed by live Postgres and honest empty states, plus the validated/rate-limited enquiry persistence endpoint and public SEO/sitemap/robots/`noindex` foundations.
5. **Admin Authentication, Shell & Enquiry Management** - Deploy CloudHike Auth via MCP; build private owner login, session/logout/password-reset flows with HTTP-only cookies, CSRF/origin checks, and `admin_users` allowlist enforcement; build shared admin shell, live overview, searchable/filterable/paginated enquiries list, and enquiry detail with immutable submissions, status updates, private notes, archiving, and audit logging.
6. **Admin Content & Studio Settings Management** - Build owner management UI and guarded admin endpoints for projects, services, and singleton studio settings (`site_settings`) with validation and `audit_events` logging.
7. **Production QA, Security Hardening & Launch** - Run end-to-end functional, security, WCAG 2.2 AA accessibility, and 360px to 1440px responsive QA; confirm CloudHike availability/backups; configure production env vars and security headers; deploy and verify live enquiry and admin flows.

## Data model

Stored in **CloudHike Postgres (Postgres 16)** (provisioned in Feature 2, `drizzle/migrations/`) with UUID primary keys, `TIMESTAMPTZ` timestamps, parameterised Drizzle queries, explicit column selects, constraints, and indexes. Exact enum values and API payload rules live in the requirements source.

### `enquiries`

- `id` (UUID, PK), `full_name` (TEXT), `email` (TEXT, normalised, indexed), `company` (TEXT, nullable), `country` (TEXT), `service` (TEXT, indexed), `budget_range` (TEXT, nullable), `project_description` (TEXT, immutable without audit trail), `timeline` (TEXT, nullable), `referral_source` (TEXT, nullable)
- `status` (TEXT, default `new`, indexed, CHECK-constrained to 8 statuses), `admin_notes` (TEXT, nullable, never public)
- `created_at` (TIMESTAMPTZ, indexed), `updated_at` (TIMESTAMPTZ), `archived_at` (TIMESTAMPTZ, nullable)

### `admin_users`

- `id` (UUID, PK), `auth_user_id` (TEXT, unique), `email` (TEXT, unique), `display_name` (TEXT, nullable), `role` (TEXT, default `owner`), `is_active` (BOOLEAN, default `true`), `created_at` / `updated_at` (TIMESTAMPTZ)
- Bootstrapped out-of-band via CloudHike Auth plus controlled SQL; never writable from public routes.

### `projects`

- `id` (UUID, PK), `title` (TEXT), `slug` (TEXT, unique), `summary` (TEXT), `description` (TEXT, nullable), `category` (TEXT, indexed), `project_type` (TEXT, CHECK: `client` | `concept` | `internal`)
- `cover_image_url` (TEXT, nullable), `gallery` (JSONB `string[]`), `technologies` (JSONB `string[]`), `is_featured` / `is_published` (BOOLEAN), `display_order` (INTEGER), `created_at` / `updated_at` (TIMESTAMPTZ)
- Composite index `(is_published, is_featured, display_order)`

### `services`

- `id` (UUID, PK), `title` (TEXT), `slug` (TEXT, unique), `short_description` (TEXT), `description` (TEXT, nullable), `deliverables` (JSONB `string[]`), `is_visible` (BOOLEAN), `display_order` (INTEGER), `created_at` / `updated_at` (TIMESTAMPTZ)
- Composite index `(is_visible, display_order)`

### `site_settings`

- Single-row table (`id = 1` CHECK constraint): `studio_name`, `contact_email`, `whatsapp_number`, `social_links` (JSONB), `default_meta_title`, `default_meta_description`, `updated_at` (env defaults as fallback).

### `audit_events`

- `id` (UUID, PK), `admin_user_id` (UUID FK -> `admin_users.id` ON DELETE RESTRICT), `entity_type` (TEXT), `entity_id` (UUID), `action` (TEXT), `metadata` (JSONB, non-sensitive only), `created_at` (TIMESTAMPTZ, indexed).

> Lock: Schema is migrated and live. `services` contains only the 4 real studio service categories; `projects` and `enquiries` contain zero mockup rows.

## Tech stack

- **Next.js `16.5.3` (App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true`)** - Server Components by default, Route Handlers for contact/auth/admin APIs, root `app/` layout.
- **React `19.3.1` & TypeScript `5.9.3` (strict)** - functional components and typed server/client boundaries.
- **pnpm (`pnpm@12.8.1`)** - package management and scripts (see `AGENTS.md`).
- **Material UI (`@mui/material@9.6.0`, `@mui/material-nextjs@9.6.0`, `@emotion/*`) + `lucide-react@1.96.0` + Custom CSS / CSS Modules** - centralised theme tokens (`theme/tokens.css`, `theme/theme.ts`). **No Tailwind CSS.**
- **CloudHike Postgres 16 + `pg@8.23.1` (`max: 5` singleton pool) + `drizzle-orm@0.45.4` + `drizzle-kit@0.31.11`** - persistent storage and versioned migrations in `drizzle/migrations/`.
- **CloudHike Auth HTTP API** - email/password sign-in, session validation, sign-out, and password reset proxied via server routes with HTTP-only cookies and `admin_users` allowlist (deployed in Feature 5).
- **Zod** - server-side validation for all untrusted input (Feature 4 onward).
- **Excluded stack:** No Tailwind CSS, Supabase, Firebase, Prisma, Redis (in v1), or custom password/auth cryptography.

## Monetization

Service-business lead generation converting qualified enquiries into scoped paid website, software, and AI automation projects. No online checkout, fixed-price catalog, or subscriptions in v1.

> TODO: Owner to confirm international-friendly budget ranges and currency formatting for the optional enquiry budget selector before Feature 4 (`/contact`).

## UI/UX

Light-first, editorial, high-contrast studio visual system shared across both the public website and private admin dashboard (white/off-white surfaces, deep charcoal/navy ink, restrained `#6554D9` purple accent, `Inter` typography, smooth `prefers-reduced-motion`-safe animations, WCAG 2.2 AA target, honest loading/empty/error/success/disabled states). Exact tokens and copy rules live in `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Section 6 and `blueprint/reference/design-system.png`.

### Main routes

- **Public:** `/` (shipped), `/services`, `/services/[slug]`, `/solutions`, `/work`, `/work/[slug]`, `/about`, `/contact`, `/privacy`, `/terms` (Feature 4).
- **Admin (private, `noindex`):** `/admin/login`, `/admin`, `/admin/enquiries`, `/admin/enquiries/[id]` (Feature 5); `/admin/projects`, `/admin/services`, `/admin/settings` (Feature 6).

## Deployment

- **Environments:** Local (`.env.local`, gitignored), Preview, and Production with isolated databases and variables.
- **Commands:** `pnpm build` / `pnpm start` (plus `db:generate`, `db:migrate`, `db:seed:services` in `package.json`).
- **Host:** Netlify or another approved Next.js-compatible host. `> TODO: Confirm final host and custom domain before Feature 7.`
- **Env vars by name:** `DATABASE_URL`, `DIRECT_URL`, `AUTH_URL`, `AUTH_PUBLISHABLE_KEY`, `AUTH_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`, `ADMIN_CONTACT_EMAIL`, `WHATSAPP_NUMBER` (optional future: email provider keys, CloudHike Storage `S3_*`).
- **CloudHike availability note:** Free Postgres runs on a shared server (30 direct / 200 pooled connections, 30s timeout, 500 MB / 128 MB RAM) and may sleep when idle; Auth using the project DB returns `503` while asleep. Decide Free vs Pro/always-on before launch. Never add fake keep-alive pings.

## Open questions

- **No-mockup-data decision vs requirements source:** `blueprint/context/decisions.md` and `project-plan.md` mandate zero mockup/demo fixtures and honest empty states, overriding earlier guide wording about concept/demo placeholder projects prior to real case studies.
- **Pending owner inputs:** Optional real homepage photos in `public/images/` and any additional page reference images in `blueprint/reference/`; international budget ranges for `/contact` (Feature 4); live studio contact email, optional WhatsApp number, social links, custom domain, hosting provider, and CloudHike Free vs Pro production tier (Features 4 to 7); optional email provider; legal sign-off on `/privacy` and `/terms` copy before launch.
- **Open non-blocking finding:** `F-08` (P3, fractional positive `limit` truncates to `LIMIT 0` in `lib/db/queries/public.ts:146`) remains tracked in `blueprint/context/findings.md`.
